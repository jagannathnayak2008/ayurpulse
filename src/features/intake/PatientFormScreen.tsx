import { FormEvent, useEffect, useRef, useState } from 'react'
import { TranslationKey } from '../../i18n/en'
import { AppLanguage, useTranslation } from '../../i18n/useTranslation'
import {
  FollowUpLanguage,
  generateFollowUpQuestions,
} from '../../services/caseService'
import {
  DURATION_UNITS,
  DurationUnit,
  NewCaseInput,
  WARNING_OPTIONS,
  WarningKey,
} from '../../types/case'
import {
  FollowUpQuestion,
  VOICE_LANGUAGES,
  VoiceLanguageCode,
  detectEmergencyPhrases,
  formatProblemWithFollowUps,
  getFollowUpQuestions,
} from './intakeRules'

interface SpeechRecognitionAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  isFinal: boolean
  0: SpeechRecognitionAlternativeLike
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionErrorEventLike {
  error: string
}

interface SpeechRecognitionInstance {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

interface PatientFormScreenProps {
  onSubmitCase: (input: NewCaseInput) => Promise<void>
  onOpenUrgent: (warnings: WarningKey[], caseSaved: boolean) => void
  onEscalateEmergencyText: (terms: string[]) => void
}

interface FormErrors {
  patientName?: string
  age?: string
  problem?: string
  durationAmount?: string
  durationUnit?: string
}

const MAX_DONE_PRESSES = 3

const WARNING_KEY_MAP: Record<WarningKey, TranslationKey> = {
  chestPain: 'warnings.chestPain',
  severeBreathing: 'warnings.severeBreathing',
  fainting: 'warnings.fainting',
}

const UNIT_KEY_MAP: Record<DurationUnit, TranslationKey> = {
  hours: 'units.hours',
  days: 'units.days',
  weeks: 'units.weeks',
  months: 'units.months',
}

function toFollowUpLanguage(code: VoiceLanguageCode): FollowUpLanguage {
  if (code === 'hi-IN') return 'hi'
  if (code === 'or-IN') return 'or'
  return 'en'
}

function toDefaultVoiceLanguage(lang: AppLanguage): VoiceLanguageCode {
  if (lang === 'hi') return 'hi-IN'
  if (lang === 'or') return 'or-IN'
  return 'en-IN'
}

export function PatientFormScreen({
  onSubmitCase,
  onOpenUrgent,
  onEscalateEmergencyText,
}: PatientFormScreenProps) {
  const { language, t } = useTranslation()

  const [warnings, setWarnings] = useState<WarningKey[]>([])
  const [patientName, setPatientName] = useState('')
  const [age, setAge] = useState('')
  const [problem, setProblem] = useState('')
  const problemRef = useRef('')
  const [durationAmount, setDurationAmount] = useState('')
  const [durationUnit, setDurationUnit] = useState<DurationUnit | ''>('')
  const [followUpAnswers, setFollowUpAnswers] = useState<
    Record<string, string>
  >({})
  const [errors, setErrors] = useState<FormErrors>({})
  const [missingInfoSummary, setMissingInfoSummary] = useState<string | null>(
    null
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [voiceLang, setVoiceLang] = useState<VoiceLanguageCode>(() =>
    toDefaultVoiceLanguage(language)
  )
  const hasManualVoiceChoiceRef = useRef(false)
  const [isListening, setIsListening] = useState(false)
  const isListeningRef = useRef(false)
  const [voiceStatusKey, setVoiceStatusKey] = useState<TranslationKey | null>(
    null
  )
  const [unsupportedLanguages, setUnsupportedLanguages] = useState<
    Partial<Record<VoiceLanguageCode, boolean>>
  >({})
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const stopWaitersRef = useRef<Array<() => void>>([])

  const [donePressCount, setDonePressCount] = useState(0)
  const [showFollowUpSection, setShowFollowUpSection] = useState(false)
  const [isPreparingQuestions, setIsPreparingQuestions] = useState(false)
  const [activeFollowUpQuestions, setActiveFollowUpQuestions] = useState<
    FollowUpQuestion[]
  >([])
  const [usingStandardFallback, setUsingStandardFallback] = useState(false)
  const followUpRequestSeq = useRef(0)

  const speechCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition ?? window.webkitSpeechRecognition
      : undefined
  const isBrowserVoiceSupported = Boolean(speechCtor)
  const isCurrentLanguageUnsupported =
    !isBrowserVoiceSupported || Boolean(unsupportedLanguages[voiceLang])

  useEffect(() => {
    if (!hasManualVoiceChoiceRef.current && !isListeningRef.current) {
      setVoiceLang(toDefaultVoiceLanguage(language))
      setVoiceStatusKey(null)
    }
  }, [language])

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort()
    }
  }, [])

  const resolveStopWaiters = () => {
    const waiters = stopWaitersRef.current.splice(0)
    waiters.forEach((resolve) => resolve())
  }

  const updateProblemText = (nextText: string) => {
    problemRef.current = nextText
    setProblem(nextText)
    setMissingInfoSummary(null)
    if (errors.problem) {
      setErrors((prev) => ({ ...prev, problem: undefined }))
    }
    if (showFollowUpSection || isPreparingQuestions) {
      followUpRequestSeq.current += 1
      setShowFollowUpSection(false)
      setIsPreparingQuestions(false)
      setActiveFollowUpQuestions([])
      setUsingStandardFallback(false)
    }
  }

  const stopVoiceAndAwaitFinalText = (): Promise<string> => {
    if (!isListeningRef.current || !recognitionRef.current) {
      return Promise.resolve(problemRef.current)
    }

    return new Promise<string>((resolve) => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        clearTimeout(fallbackTimer)
        resolve(problemRef.current)
      }

      const fallbackTimer = setTimeout(() => {
        isListeningRef.current = false
        setIsListening(false)
        finish()
      }, 1500)

      stopWaitersRef.current.push(finish)
      try {
        recognitionRef.current?.stop()
      } catch {
        isListeningRef.current = false
        setIsListening(false)
        finish()
      }
    })
  }

  const toggleWarning = (key: WarningKey) => {
    setWarnings((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    )
  }

  const emergencyPhrasesInProblem = detectEmergencyPhrases(problem)
  const hasEmergencyText = emergencyPhrasesInProblem.length > 0

  const handleVoiceLanguageChange = (nextLang: VoiceLanguageCode) => {
    hasManualVoiceChoiceRef.current = true
    if (isListeningRef.current) {
      recognitionRef.current?.stop()
      isListeningRef.current = false
      setIsListening(false)
    }
    setVoiceLang(nextLang)
    setVoiceStatusKey(null)
  }

  const handleSpeakClick = () => {
    if (!speechCtor || isCurrentLanguageUnsupported) {
      setVoiceStatusKey('form.voiceUnavailable')
      return
    }

    if (isListeningRef.current) {
      recognitionRef.current?.stop()
      isListeningRef.current = false
      setIsListening(false)
      return
    }

    setVoiceStatusKey(null)

    try {
      const recognition = new speechCtor()
      recognition.lang = voiceLang
      recognition.continuous = false
      recognition.interimResults = false

      recognition.onresult = (event) => {
        const spokenParts: string[] = []
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          if (result && result.isFinal && result[0]?.transcript) {
            spokenParts.push(result[0].transcript.trim())
          }
        }
        const spokenText = spokenParts.join(' ').trim()
        if (spokenText) {
          const existing = problemRef.current.trimEnd()
          const combined = existing ? `${existing} ${spokenText}` : spokenText
          updateProblemText(combined)
        }
      }

      recognition.onerror = (event) => {
        isListeningRef.current = false
        setIsListening(false)
        if (
          event.error === 'language-not-supported' ||
          event.error === 'service-not-allowed'
        ) {
          setUnsupportedLanguages((prev) => ({ ...prev, [voiceLang]: true }))
          setVoiceStatusKey('form.voiceUnavailable')
        } else if (event.error === 'not-allowed') {
          setVoiceStatusKey('form.voiceDenied')
        } else if (event.error === 'audio-capture') {
          setVoiceStatusKey('form.voiceNoMic')
        } else if (event.error === 'no-speech') {
          setVoiceStatusKey('form.voiceNoSpeech')
        } else {
          setVoiceStatusKey('form.voiceFailed')
        }
        resolveStopWaiters()
      }

      recognition.onend = () => {
        isListeningRef.current = false
        setIsListening(false)
        resolveStopWaiters()
      }

      recognitionRef.current = recognition
      recognition.start()
      isListeningRef.current = true
      setIsListening(true)
    } catch {
      isListeningRef.current = false
      setIsListening(false)
      setVoiceStatusKey('form.voiceUnavailable')
    }
  }

  const handleDoneClick = async () => {
    if (donePressCount >= MAX_DONE_PRESSES || isPreparingQuestions) {
      return
    }

    const finalProblem = await stopVoiceAndAwaitFinalText()
    const trimmed = finalProblem.trim()
    if (trimmed.length < 15) {
      return
    }

    const emergencyTerms = detectEmergencyPhrases(trimmed)
    if (emergencyTerms.length > 0) {
      onEscalateEmergencyText(emergencyTerms)
      return
    }

    setDonePressCount((prev) => prev + 1)
    setShowFollowUpSection(true)
    setIsPreparingQuestions(true)
    setUsingStandardFallback(false)
    setActiveFollowUpQuestions([])

    const requestId = ++followUpRequestSeq.current
    const followUpLang = toFollowUpLanguage(voiceLang)

    try {
      const aiQuestions = await generateFollowUpQuestions(trimmed, followUpLang)
      if (followUpRequestSeq.current !== requestId) return

      if (aiQuestions.length > 0) {
        setActiveFollowUpQuestions(
          aiQuestions.map((prompt) => ({
            id: prompt,
            prompt,
            placeholder: t('form.followUpAnswerPlaceholder'),
          }))
        )
        setUsingStandardFallback(false)
      } else {
        setActiveFollowUpQuestions(getFollowUpQuestions(trimmed))
        setUsingStandardFallback(true)
      }
    } catch {
      if (followUpRequestSeq.current !== requestId) return
      setActiveFollowUpQuestions(getFollowUpQuestions(trimmed))
      setUsingStandardFallback(true)
    } finally {
      if (followUpRequestSeq.current === requestId) {
        setIsPreparingQuestions(false)
      }
    }
  }

  const validate = (currentProblem: string): {
    nextErrors: FormErrors
    missingSummary: string | null
  } => {
    const nextErrors: FormErrors = {}
    const missingGaps: string[] = []

    if (!patientName.trim()) {
      nextErrors.patientName = t('form.errName')
    }

    const trimmedAge = age.trim()
    if (!trimmedAge) {
      nextErrors.age = t('form.errAgeEmpty')
      missingGaps.push(t('form.missingAge'))
    } else if (!/^\d+$/.test(trimmedAge)) {
      nextErrors.age = t('form.errAgeWhole')
    } else {
      const numericAge = Number(trimmedAge)
      if (numericAge < 1) {
        nextErrors.age = t('form.errAgeBaby')
      } else if (numericAge > 120) {
        nextErrors.age = t('form.errAgeRange')
      }
    }

    const trimmedProblem = currentProblem.trim()
    if (!trimmedProblem) {
      nextErrors.problem = t('form.errProblemEmpty')
      missingGaps.push(t('form.missingProblem'))
    } else if (trimmedProblem.length < 15) {
      nextErrors.problem = t('form.errProblemShort')
      missingGaps.push(t('form.missingProblemDetail'))
    }

    const trimmedDurationAmount = durationAmount.trim()
    let durationMissing = false
    if (!trimmedDurationAmount) {
      nextErrors.durationAmount = t('form.errDurationEmpty')
      durationMissing = true
    } else if (
      !/^\d+$/.test(trimmedDurationAmount) ||
      Number(trimmedDurationAmount) < 1
    ) {
      nextErrors.durationAmount = t('form.errDurationInvalid')
    }

    if (!durationUnit) {
      nextErrors.durationUnit = t('form.errDurationUnit')
      durationMissing = true
    }

    if (durationMissing) {
      missingGaps.push(t('form.missingDuration'))
    }

    const missingSummary =
      missingGaps.length > 0
        ? t('form.missingSummary', { gaps: missingGaps.join(', ') })
        : null

    return { nextErrors, missingSummary }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)

    const finalProblem = await stopVoiceAndAwaitFinalText()
    const emergencyTerms = detectEmergencyPhrases(finalProblem)
    if (emergencyTerms.length > 0) {
      onEscalateEmergencyText(emergencyTerms)
      return
    }

    const { nextErrors, missingSummary } = validate(finalProblem)
    setErrors(nextErrors)
    setMissingInfoSummary(missingSummary)

    if (Object.keys(nextErrors).length > 0 || !durationUnit) {
      return
    }

    const combinedProblem = formatProblemWithFollowUps(
      finalProblem,
      showFollowUpSection ? activeFollowUpQuestions : [],
      followUpAnswers
    )

    setIsSubmitting(true)
    try {
      await onSubmitCase({
        patientName,
        age: Number(age.trim()),
        problem: combinedProblem,
        durationValue: Number(durationAmount.trim()),
        durationUnit,
        warnings,
      })
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : t('form.saveErrorFallback')
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasUrgentWarning = warnings.length > 0
  const isProblemReadyForDone = problem.trim().length >= 15

  return (
    <div className="stack-lg">
      <div className="stack-sm">
        <h1 className="page-title">{t('form.title')}</h1>
        <p className="page-subtitle">{t('form.subtitle')}</p>
      </div>

      <form className="card stack-lg" onSubmit={handleSubmit} noValidate>
        <fieldset
          className={`warning-fieldset stack-sm${
            hasUrgentWarning ? ' has-warning' : ''
          }`}
        >
          <legend className="warning-legend">{t('form.warningsLegend')}</legend>

          <div className="checkbox-list">
            {WARNING_OPTIONS.map((option) => {
              const checked = warnings.includes(option.key)
              return (
                <label key={option.key} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isSubmitting}
                    onChange={() => toggleWarning(option.key)}
                  />
                  <span>{t(WARNING_KEY_MAP[option.key])}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="notice-box" role="note">
          {t('common.safetyNotice')}
        </div>

        {hasUrgentWarning && (
          <div className="emergency-box stack-sm" role="alert">
            <strong>{t('form.urgentSelected')}</strong>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-emergency"
                disabled={isSubmitting}
                onClick={() => onOpenUrgent(warnings, false)}
              >
                {t('form.openUrgentBtn')}
              </button>
            </div>
          </div>
        )}

        <div className="field-grid field-grid-two">
          <div className="field-group">
            <label htmlFor="patient-name" className="field-label">
              {t('form.nameLabel')}
            </label>
            <input
              id="patient-name"
              type="text"
              className={`text-input${errors.patientName ? ' has-error' : ''}`}
              placeholder={t('form.namePlaceholder')}
              value={patientName}
              disabled={isSubmitting}
              onChange={(e) => {
                setPatientName(e.target.value)
                if (errors.patientName) {
                  setErrors((prev) => ({ ...prev, patientName: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.patientName)}
            />
            <span className="field-hint">{t('form.nameHint')}</span>
            {errors.patientName && (
              <span className="field-error" role="status">
                {errors.patientName}
              </span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="patient-age" className="field-label">
              {t('form.ageLabel')}
            </label>
            <input
              id="patient-age"
              type="number"
              min={1}
              max={120}
              step={1}
              inputMode="numeric"
              className={`text-input${errors.age ? ' has-error' : ''}`}
              placeholder={t('form.agePlaceholder')}
              value={age}
              disabled={isSubmitting}
              onChange={(e) => {
                setAge(e.target.value)
                setMissingInfoSummary(null)
                if (errors.age) {
                  setErrors((prev) => ({ ...prev, age: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.age)}
            />
            <span className="field-hint">{t('form.ageHint')}</span>
            {errors.age && (
              <span className="field-error" role="status">
                {errors.age}
              </span>
            )}
          </div>
        </div>

        <div className="field-group">
          <div className="problem-header">
            <label htmlFor="patient-problem" className="field-label">
              {t('form.problemLabel')}
            </label>

            <div className="voice-controls">
              <label htmlFor="voice-language" className="field-hint">
                {t('form.voiceLanguageLabel')}
              </label>
              <select
                id="voice-language"
                className="select-input voice-select"
                value={voiceLang}
                disabled={isSubmitting}
                onChange={(e) =>
                  handleVoiceLanguageChange(e.target.value as VoiceLanguageCode)
                }
              >
                {VOICE_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={isSubmitting || isCurrentLanguageUnsupported}
                onClick={handleSpeakClick}
              >
                {isListening ? t('form.stopBtn') : t('form.speakBtn')}
              </button>
            </div>
          </div>

          {(isCurrentLanguageUnsupported || voiceStatusKey) && (
            <span className="field-error" role="status">
              {isCurrentLanguageUnsupported
                ? t('form.voiceUnavailable')
                : voiceStatusKey
                  ? t(voiceStatusKey)
                  : ''}
            </span>
          )}

          {isListening && (
            <span className="field-hint" role="status">
              {t('form.listening')}
            </span>
          )}

          <textarea
            id="patient-problem"
            rows={4}
            className={`text-area${errors.problem ? ' has-error' : ''}`}
            placeholder={t('form.problemPlaceholder')}
            value={problem}
            disabled={isSubmitting}
            onChange={(e) => updateProblemText(e.target.value)}
            aria-invalid={Boolean(errors.problem)}
          />
          <span className="field-hint">{t('form.problemHint')}</span>
          {errors.problem && (
            <span className="field-error" role="status">
              {errors.problem}
            </span>
          )}

          {!showFollowUpSection && donePressCount < MAX_DONE_PRESSES && (
            <div className="btn-row" style={{ marginTop: '0.25rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={
                  isSubmitting ||
                  isPreparingQuestions ||
                  !isProblemReadyForDone
                }
                onClick={() => void handleDoneClick()}
              >
                {t('form.doneBtn')}
              </button>
            </div>
          )}

          {!showFollowUpSection && donePressCount >= MAX_DONE_PRESSES && (
            <span className="field-hint">
              {t('form.doneLimitReached', { max: MAX_DONE_PRESSES })}
            </span>
          )}
        </div>

        {hasEmergencyText && (
          <div className="emergency-box stack-sm" role="alert">
            <strong>{t('urgent.outOfScope')}</strong>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-emergency"
                onClick={() =>
                  onEscalateEmergencyText(emergencyPhrasesInProblem)
                }
              >
                {t('form.openUrgentCallBtn')}
              </button>
            </div>
          </div>
        )}

        {!hasEmergencyText && showFollowUpSection && (
          <div className="followup-box stack-md">
            <div className="stack-sm">
              <span className="field-label">{t('form.followUpsTitle')}</span>
              <span className="field-hint">{t('form.followUpsNote')}</span>
              {usingStandardFallback && (
                <span
                  className="badge badge-green"
                  style={{ alignSelf: 'flex-start' }}
                >
                  {t('form.followUpsStandardBadge')}
                </span>
              )}
            </div>

            {isPreparingQuestions ? (
              <span className="field-hint" role="status">
                {t('form.followUpsPreparing')}
              </span>
            ) : (
              activeFollowUpQuestions.map((question, index) => (
                <div key={question.id} className="field-group">
                  <label htmlFor={`followup-${index}`} className="field-label">
                    {question.prompt}
                  </label>
                  <input
                    id={`followup-${index}`}
                    type="text"
                    className="text-input"
                    placeholder={
                      usingStandardFallback
                        ? question.placeholder
                        : t('form.followUpAnswerPlaceholder')
                    }
                    value={followUpAnswers[question.id] ?? ''}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      setFollowUpAnswers((prev) => ({
                        ...prev,
                        [question.id]: e.target.value,
                      }))
                    }
                  />
                </div>
              ))
            )}
          </div>
        )}

        <div className="field-group">
          <span className="field-label">{t('form.durationLabel')}</span>
          <div className="duration-grid">
            <div className="field-group">
              <label htmlFor="patient-duration-value" className="field-hint">
                {t('form.durationNumberLabel')}
              </label>
              <input
                id="patient-duration-value"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                className={`text-input${
                  errors.durationAmount ? ' has-error' : ''
                }`}
                placeholder={t('form.durationNumberPlaceholder')}
                value={durationAmount}
                disabled={isSubmitting}
                onChange={(e) => {
                  setDurationAmount(e.target.value)
                  setMissingInfoSummary(null)
                  if (errors.durationAmount) {
                    setErrors((prev) => ({
                      ...prev,
                      durationAmount: undefined,
                    }))
                  }
                }}
                aria-invalid={Boolean(errors.durationAmount)}
              />
              {errors.durationAmount && (
                <span className="field-error" role="status">
                  {errors.durationAmount}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="patient-duration-unit" className="field-hint">
                {t('form.durationUnitLabel')}
              </label>
              <select
                id="patient-duration-unit"
                className={`select-input${
                  errors.durationUnit ? ' has-error' : ''
                }`}
                value={durationUnit}
                disabled={isSubmitting}
                onChange={(e) => {
                  setDurationUnit(e.target.value as DurationUnit | '')
                  setMissingInfoSummary(null)
                  if (errors.durationUnit) {
                    setErrors((prev) => ({ ...prev, durationUnit: undefined }))
                  }
                }}
                aria-invalid={Boolean(errors.durationUnit)}
              >
                <option value="">{t('form.durationSelectUnit')}</option>
                {DURATION_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {t(UNIT_KEY_MAP[unit])}
                  </option>
                ))}
              </select>
              {errors.durationUnit && (
                <span className="field-error" role="status">
                  {errors.durationUnit}
                </span>
              )}
            </div>
          </div>
        </div>

        {missingInfoSummary && (
          <div className="notice-box" role="alert">
            {missingInfoSummary}
          </div>
        )}

        {isSubmitting && (
          <div className="notice-box" role="status">
            {t('form.savingNotice')}
          </div>
        )}

        {submitError && (
          <div className="notice-box" role="alert">
            <strong>{t('form.saveErrorPrefix')}</strong> {submitError}
          </div>
        )}

        <div className="btn-row">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`btn ${
              hasUrgentWarning || hasEmergencyText
                ? 'btn-emergency'
                : 'btn-primary'
            }`}
          >
            {isSubmitting
              ? t('form.submitSaving')
              : hasEmergencyText
                ? t('form.submitUrgentText')
                : hasUrgentWarning
                  ? t('form.submitUrgentCheckbox')
                  : t('form.submitSave')}
          </button>
        </div>
      </form>
    </div>
  )
}
