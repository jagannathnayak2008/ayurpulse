import { useState } from 'react'
import { PrakritiSummaryCard } from '../../components/PrakritiSummaryCard'
import { Button, Card, Notice, PageHeader } from '../../components/ui'
import { useTranslation } from '../../i18n/useTranslation'
import { savePrakritiResult } from '../../services/caseService'
import { DoshaType, ScreenId } from '../../types/case'
import {
  PRAKRITI_QUESTIONS,
  PrakritiScores,
  calculatePrakritiScores,
} from './prakritiQuiz'

interface PrakritiQuizScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function PrakritiQuizScreen({ onNavigate }: PrakritiQuizScreenProps) {
  const { t } = useTranslation()
  const [stepIndex, setStepIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, DoshaType>>({})
  const [stepError, setStepError] = useState<string | null>(null)
  const [result, setResult] = useState<PrakritiScores | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveDone, setSaveDone] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const totalQuestions = PRAKRITI_QUESTIONS.length
  const currentQuestion = PRAKRITI_QUESTIONS[stepIndex]
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id]
    : undefined

  const handleSelectOption = (dosha: DoshaType) => {
    if (!currentQuestion) return
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: dosha }))
    setStepError(null)
  }

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepError(null)
      setStepIndex((prev) => prev - 1)
    }
  }

  const handleNextOrFinish = async () => {
    if (!currentAnswer) {
      setStepError(t('prakriti.selectPrompt'))
      return
    }

    if (stepIndex < totalQuestions - 1) {
      setStepError(null)
      setStepIndex((prev) => prev + 1)
      return
    }

    const computed = calculatePrakritiScores(answers)
    setResult(computed)
    setIsSaving(true)
    setSaveDone(false)
    setSaveError(null)

    try {
      await savePrakritiResult(computed)
      setSaveDone(true)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Could not save result.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleRetake = () => {
    setStepIndex(0)
    setAnswers({})
    setStepError(null)
    setResult(null)
    setIsSaving(false)
    setSaveDone(false)
    setSaveError(null)
  }

  if (result) {
    return (
      <div className="stack-lg">
        <PageHeader
          title={t('prakriti.resultTitle')}
          subtitle={t('prakriti.subtitle')}
        />

        <Card className="stack-lg">
          <PrakritiSummaryCard
            vata={result.vata}
            pitta={result.pitta}
            kapha={result.kapha}
            dominant={result.dominant}
          />

          {isSaving && (
            <Notice tone="info" role="status">
              {t('prakriti.saving')}
            </Notice>
          )}

          {saveDone && (
            <Notice tone="info" role="status">
              {t('prakriti.savedNote')}
            </Notice>
          )}

          {saveError && (
            <Notice tone="warn" role="alert">
              {t('prakriti.saveError', { error: saveError })}
            </Notice>
          )}

          <div className="btn-row">
            <Button variant="primary" onClick={handleRetake}>
              {t('prakriti.retakeBtn')}
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('records')}>
              {t('prakriti.viewRecordsBtn')}
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const progressPercent = Math.round(((stepIndex + 1) / totalQuestions) * 100)

  return (
    <div className="stack-lg">
      <PageHeader title={t('prakriti.title')} subtitle={t('prakriti.subtitle')} />

      <Notice tone="info">{t('prakriti.disclaimer')}</Notice>

      <Card className="stack-lg">
        <div className="stack-sm">
          <div className="case-header">
            <span className="field-label">
              {t('prakriti.progress', {
                current: stepIndex + 1,
                total: totalQuestions,
              })}
            </span>
            <span className="muted-text">{progressPercent}%</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
            aria-valuenow={stepIndex + 1}
          >
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <h2 className="section-title">{t(currentQuestion.promptKey)}</h2>

        <div className="quiz-options" role="radiogroup" aria-label={t(currentQuestion.promptKey)}>
          {currentQuestion.options.map((option) => {
            const selected = currentAnswer === option.dosha
            return (
              <button
                key={option.dosha}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`quiz-option${selected ? ' is-selected' : ''}`}
                onClick={() => handleSelectOption(option.dosha)}
              >
                {t(option.labelKey)}
              </button>
            )
          })}
        </div>

        {stepError && (
          <span className="field-error" role="status">
            {stepError}
          </span>
        )}

        <div className="btn-row">
          <Button
            variant="secondary"
            disabled={stepIndex === 0}
            onClick={handleBack}
          >
            {t('prakriti.back')}
          </Button>
          <Button
            variant="primary"
            onClick={() => void handleNextOrFinish()}
          >
            {stepIndex === totalQuestions - 1
              ? t('prakriti.finish')
              : t('prakriti.next')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
