import { FormEvent, useEffect, useRef, useState } from 'react'
import {
  FollowUpLanguage,
  generateFollowUpQuestions,
} from '../../services/caseService'
import {
  DURATION_UNITS,
  DurationUnit,
  NewCaseInput,
  SAFETY_NOTICE,
  WARNING_OPTIONS,
  WarningKey,
} from '../../types/case'
import {
  FollowUpQuestion,
  OUT_OF_SCOPE_ESCALATION_MESSAGE,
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
  onEscalateEmergencyText: (terms: string[], message: string) => void
}

interface FormErrors {
  patientName?: string
  age?: string
  problem?: string
  durationAmount?: string
  durationUnit?: string
}

const VOICE_UNAVAILABLE_MESSAGE =
  "Voice isn't available for this language in your browser. Please type."

function toFollowUpLanguage(code: VoiceLanguageCode): FollowUpLanguage {
  if (code === 'hi-IN') return 'hi'
  if (code === 'or-IN') return 'or'
  return 'en'
}

export function PatientFormScreen({
  onSubmitCase,
  onOpenUrgent,
  onEscalateEmergencyText,
}: PatientFormScreenProps) {
  const [warnings, setWarnings] = useState<WarningKey[]>([])
  const [patientName, setPatientName] = useState('')
  const [age, setAge] = useState('')
  const [problem, setProblem] = useState('')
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

  const [voiceLang, setVoiceLang] = useState<VoiceLanguageCode>('en-IN')
  const [isListening, setIsListening] = useState(false)
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null)
  const [unsupportedLanguages, setUnsupportedLanguages] = useState<
    Partial<Record<VoiceLanguageCode, boolean>>
  >({})
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)

  const [aiQuestions, setAiQuestions] = useState<FollowUpQuestion[]>([])
  const [isLoadingFollowUps, setIsLoadingFollowUps] = useState(false)
  const [hasSettledFollowUps, setHasSettledFollowUps] = useState(false)
  const followUpRequestSeq = useRef(0)

  const speechCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition ?? window.webkitSpeechRecognition
      : undefined
  const isBrowserVoiceSupported = Boolean(speechCtor)
  const isCurrentLanguageUnsupported =
    !isBrowserVoiceSupported || Boolean(unsupportedLanguages[voiceLang])

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort()
    }
  }, [])

  const toggleWarning = (key: WarningKey) => {
    setWarnings((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    )
  }

  const emergencyPhrasesInProblem = detectEmergencyPhrases(problem)
  const hasEmergencyText = emergencyPhrasesInProblem.length > 0
  const ruleBasedQuestions = hasEmergencyText
    ? []
    : getFollowUpQuestions(problem)

  useEffect(() => {
    const trimmed = problem.trim()
    if (hasEmergencyText || trimmed.length < 15 || trimmed.length > 500) {
      followUpRequestSeq.current += 1
      setAiQuestions([])
      setIsLoadingFollowUps(false)
      setHasSettledFollowUps(trimmed.length > 500 && !hasEmergencyText)
      return
    }

    setHasSettledFollowUps(false)
    const requestId = ++followUpRequestSeq.current
    const language = toFollowUpLanguage(voiceLang)

    const debounceId = setTimeout(() => {
      setIsLoadingFollowUps(true)
      void generateFollowUpQuestions(trimmed, language)
        .then((questions) => {
          if (followUpRequestSeq.current !== requestId) return
          setAiQuestions(
            questions.map((prompt) => ({
              id: prompt,
              prompt,
              placeholder: 'Your answer (optional)',
            }))
          )
        })
        .catch(() => {
          if (followUpRequestSeq.current !== requestId) return
          setAiQuestions([])
        })
        .finally(() => {
          if (followUpRequestSeq.current !== requestId) return
          setIsLoadingFollowUps(false)
          setHasSettledFollowUps(true)
        })
    }, 1500)

    return () => {
      clearTimeout(debounceId)
    }
  }, [problem, voiceLang, hasEmergencyText])

  const followUpQuestions = hasEmergencyText
    ? []
    : aiQuestions.length > 0
      ? aiQuestions
      : hasSettledFollowUps
        ? ruleBasedQuestions
        : []

  const handleVoiceLanguageChange = (nextLang: VoiceLanguageCode) => {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    }
    setVoiceLang(nextLang)
    setVoiceStatus(null)
  }

  const handleSpeakClick = () => {
    if (!speechCtor || isCurrentLanguageUnsupported) {
      setVoiceStatus(VOICE_UNAVAILABLE_MESSAGE)
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    setVoiceStatus(null)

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
          setProblem((prev) => {
            const existing = prev.trimEnd()
            return existing ? `${existing} ${spokenText}` : spokenText
          })
          setErrors((prev) => ({ ...prev, problem: undefined }))
          setMissingInfoSummary(null)
        }
      }

      recognition.onerror = (event) => {
        setIsListening(false)
        if (
          event.error === 'language-not-supported' ||
          event.error === 'service-not-allowed'
        ) {
          setUnsupportedLanguages((prev) => ({ ...prev, [voiceLang]: true }))
          setVoiceStatus(VOICE_UNAVAILABLE_MESSAGE)
        } else if (event.error === 'not-allowed') {
          setVoiceStatus(
            'Microphone permission was denied. Please allow microphone access in your browser settings or type.'
          )
        } else if (event.error === 'audio-capture') {
          setVoiceStatus(
            'No microphone was found on this device. Please type your details.'
          )
        } else if (event.error === 'no-speech') {
          setVoiceStatus(
            'No speech was detected. Please try again or type your details.'
          )
        } else {
          setVoiceStatus(
            'Voice input could not complete. Please type your details.'
          )
        }
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
      recognition.start()
      setIsListening(true)
    } catch {
      setIsListening(false)
      setVoiceStatus(VOICE_UNAVAILABLE_MESSAGE)
    }
  }

  const validate = (): {
    nextErrors: FormErrors
    missingSummary: string | null
  } => {
    const nextErrors: FormErrors = {}
    const missingGaps: string[] = []

    if (!patientName.trim()) {
      nextErrors.patientName = 'Please enter a made-up name.'
    }

    const trimmedAge = age.trim()
    if (!trimmedAge) {
      nextErrors.age = 'Please enter an age (whole number from 1 to 120).'
      missingGaps.push('age')
    } else if (!/^\d+$/.test(trimmedAge)) {
      nextErrors.age =
        'Age must be a whole number from 1 to 120 (no decimals or letters).'
    } else {
      const numericAge = Number(trimmedAge)
      if (numericAge < 1) {
        nextErrors.age =
          'Age must be a whole number from 1 to 120. For babies under 1, see a doctor directly.'
      } else if (numericAge > 120) {
        nextErrors.age = 'Age must be a whole number from 1 to 120.'
      }
    }

    const trimmedProblem = problem.trim()
    if (!trimmedProblem) {
      nextErrors.problem =
        'Please add a little more detail so the doctor can help you (describe the problem in at least 15 characters).'
      missingGaps.push('problem description')
    } else if (trimmedProblem.length < 15) {
      nextErrors.problem =
        'Please add a little more detail so the doctor can help you (at least 15 characters).'
      missingGaps.push('more detail in problem (at least 15 characters)')
    }

    const trimmedDurationAmount = durationAmount.trim()
    let durationMissing = false
    if (!trimmedDurationAmount) {
      nextErrors.durationAmount = 'Please enter a duration number.'
      durationMissing = true
    } else if (
      !/^\d+$/.test(trimmedDurationAmount) ||
      Number(trimmedDurationAmount) < 1
    ) {
      nextErrors.durationAmount =
        'Please enter a whole duration number of 1 or more.'
    }

    if (!durationUnit) {
      nextErrors.durationUnit =
        'Please select a unit (hours, days, weeks, or months).'
      durationMissing = true
    }

    if (durationMissing) {
      missingGaps.push('duration')
    }

    const missingSummary =
      missingGaps.length > 0
        ? `Please add a little more detail so the doctor can help you. Missing: ${missingGaps.join(', ')}.`
        : null

    return { nextErrors, missingSummary }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)

    if (hasEmergencyText) {
      onEscalateEmergencyText(
        emergencyPhrasesInProblem,
        OUT_OF_SCOPE_ESCALATION_MESSAGE
      )
      return
    }

    const { nextErrors, missingSummary } = validate()
    setErrors(nextErrors)
    setMissingInfoSummary(missingSummary)

    if (Object.keys(nextErrors).length > 0 || !durationUnit) {
      return
    }

    const combinedProblem = formatProblemWithFollowUps(
      problem,
      followUpQuestions,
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
        err instanceof Error
          ? err.message
          : 'Could not save your case. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasUrgentWarning = warnings.length > 0

  return (
    <div className="stack-lg">
      <div className="stack-sm">
        <h1 className="page-title">Patient Intake Form</h1>
        <p className="page-subtitle">
          Enter made-up details only. This form collects intake notes and does
          not diagnose or suggest medicines.
        </p>
      </div>

      <form className="card stack-lg" onSubmit={handleSubmit} noValidate>
        <fieldset
          className={`warning-fieldset stack-sm${
            hasUrgentWarning ? ' has-warning' : ''
          }`}
        >
          <legend className="warning-legend">
            Emergency warning check (tick if present right now)
          </legend>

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
                  <span>{option.label}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="notice-box" role="note">
          {SAFETY_NOTICE}
        </div>

        {hasUrgentWarning && (
          <div className="emergency-box stack-sm" role="alert">
            <strong>
              Emergency warning selected. Seek immediate help or call 112 right
              away.
            </strong>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-emergency"
                disabled={isSubmitting}
                onClick={() => onOpenUrgent(warnings, false)}
              >
                Open Urgent Help Alert (112)
              </button>
            </div>
          </div>
        )}

        <div className="field-grid field-grid-two">
          <div className="field-group">
            <label htmlFor="patient-name" className="field-label">
              Made-up name
            </label>
            <input
              id="patient-name"
              type="text"
              className={`text-input${errors.patientName ? ' has-error' : ''}`}
              placeholder="e.g., Aarav Demo"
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
            <span className="field-hint">
              Please use a fictional name, not your real name.
            </span>
            {errors.patientName && (
              <span className="field-error" role="status">
                {errors.patientName}
              </span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="patient-age" className="field-label">
              Age
            </label>
            <input
              id="patient-age"
              type="number"
              min={1}
              max={120}
              step={1}
              inputMode="numeric"
              className={`text-input${errors.age ? ' has-error' : ''}`}
              placeholder="e.g., 34"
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
            <span className="field-hint">
              Whole number from 1 to 120. For babies under 1, see a doctor
              directly.
            </span>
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
              Problem
            </label>

            <div className="voice-controls">
              <label htmlFor="voice-language" className="field-hint">
                Voice language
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
                {isListening ? 'Stop' : 'Speak'}
              </button>
            </div>
          </div>

          {(isCurrentLanguageUnsupported || voiceStatus) && (
            <span className="field-error" role="status">
              {isCurrentLanguageUnsupported
                ? VOICE_UNAVAILABLE_MESSAGE
                : voiceStatus}
            </span>
          )}

          {isListening && (
            <span className="field-hint" role="status">
              Listening ({voiceLang})... speak now, then review the text below.
            </span>
          )}

          <textarea
            id="patient-problem"
            rows={4}
            className={`text-area${errors.problem ? ' has-error' : ''}`}
            placeholder="Describe the main issue in plain words (made-up demo details)"
            value={problem}
            disabled={isSubmitting}
            onChange={(e) => {
              setProblem(e.target.value)
              setMissingInfoSummary(null)
              if (errors.problem) {
                setErrors((prev) => ({ ...prev, problem: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.problem)}
          />
          <span className="field-hint">
            Include at least 15 characters so the doctor has enough detail.
          </span>
          {errors.problem && (
            <span className="field-error" role="status">
              {errors.problem}
            </span>
          )}
        </div>

        {hasEmergencyText && (
          <div className="emergency-box stack-sm" role="alert">
            <strong>{OUT_OF_SCOPE_ESCALATION_MESSAGE}</strong>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-emergency"
                onClick={() =>
                  onEscalateEmergencyText(
                    emergencyPhrasesInProblem,
                    OUT_OF_SCOPE_ESCALATION_MESSAGE
                  )
                }
              >
                Open Urgent Help (Call 112)
              </button>
            </div>
          </div>
        )}

        {!hasEmergencyText &&
          (isLoadingFollowUps || followUpQuestions.length > 0) && (
            <div className="followup-box stack-md">
              <div className="stack-sm">
                <span className="field-label">
                  Optional follow-up questions (facts only)
                </span>
                <span className="field-hint">
                  Questions are generated automatically to collect facts. They
                  are not medical advice.
                </span>
              </div>

              {isLoadingFollowUps && followUpQuestions.length === 0 ? (
                <span className="field-hint" role="status">
                  Preparing follow-up questions...
                </span>
              ) : (
                followUpQuestions.map((question, index) => (
                  <div key={question.id} className="field-group">
                    <label
                      htmlFor={`followup-${index}`}
                      className="field-label"
                    >
                      {question.prompt}
                    </label>
                    <input
                      id={`followup-${index}`}
                      type="text"
                      className="text-input"
                      placeholder={question.placeholder}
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
          <span className="field-label">Duration</span>
          <div className="duration-grid">
            <div className="field-group">
              <label htmlFor="patient-duration-value" className="field-hint">
                Number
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
                placeholder="e.g., 8"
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
                Unit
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
                <option value="">Select unit</option>
                {DURATION_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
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
            Saving your case securely...
          </div>
        )}

        {submitError && (
          <div className="notice-box" role="alert">
            <strong>Could not save case:</strong> {submitError}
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
              ? 'Saving...'
              : hasEmergencyText
                ? 'Open Urgent Help (112)'
                : hasUrgentWarning
                  ? 'Save Urgent Case & Open 112 Alert'
                  : 'Save Case'}
          </button>
        </div>
      </form>
    </div>
  )
}
