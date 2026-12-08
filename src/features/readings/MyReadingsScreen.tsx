import { FormEvent, useCallback, useEffect, useState } from 'react'
import { ReadingsChartsPanel } from '../../components/ReadingsChartsPanel'
import { useTranslation } from '../../i18n/useTranslation'
import { getMyReadings, insertReadings } from '../../services/caseService'
import { HealthReading, ReadingKind } from '../../types/case'
import {
  READING_CONFIGS,
  READING_CONFIG_MAP,
  buildSevenDayDemoReadings,
  validateReadingValue,
} from './readingsRules'

export function MyReadingsScreen() {
  const { t } = useTranslation()
  const [readings, setReadings] = useState<HealthReading[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedNotice, setGeneratedNotice] = useState(false)

  const [selectedKind, setSelectedKind] = useState<ReadingKind>('pulse')
  const [rawValue, setRawValue] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSavingManual, setIsSavingManual] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadReadings = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const list = await getMyReadings()
      setReadings(list)
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load readings.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadReadings()
  }, [loadReadings])

  const handleGenerateDemo = async () => {
    setIsGenerating(true)
    setActionError(null)
    setGeneratedNotice(false)
    try {
      const demoRows = buildSevenDayDemoReadings()
      await insertReadings(demoRows)
      await loadReadings()
      setGeneratedNotice(true)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not generate demo readings.'
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const handleManualSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError(null)
    setGeneratedNotice(false)

    const validation = validateReadingValue(selectedKind, rawValue)
    if (!validation.valid) {
      setFormError(
        t('readings.errRange', {
          min: validation.config.min,
          max: validation.config.max,
          unit: validation.config.unit,
        })
      )
      return
    }

    setFormError(null)
    setIsSavingManual(true)
    try {
      await insertReadings([{ kind: selectedKind, value: validation.value }])
      setRawValue('')
      await loadReadings()
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not save reading.'
      )
    } finally {
      setIsSavingManual(false)
    }
  }

  const activeConfig = READING_CONFIG_MAP[selectedKind]

  return (
    <div className="stack-lg">
      <div className="case-header">
        <div className="stack-sm">
          <h1 className="page-title">{t('readings.title')}</h1>
          <p className="page-subtitle">{t('readings.subtitle')}</p>
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={isGenerating || isSavingManual}
            onClick={() => void handleGenerateDemo()}
          >
            {isGenerating
              ? t('readings.generatingBtn')
              : t('readings.generateBtn')}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isLoading || isGenerating}
            onClick={() => void loadReadings()}
          >
            {isLoading ? t('common.refreshing') : t('common.refresh')}
          </button>
        </div>
      </div>

      <div className="notice-box" role="note">
        {t('readings.disclaimer')}
      </div>

      {generatedNotice && (
        <div className="notice-box" role="status">
          {t('readings.generatedNote')}
        </div>
      )}

      {actionError && (
        <div className="notice-box" role="alert">
          {actionError}
        </div>
      )}

      <form className="card stack-md" onSubmit={handleManualSubmit} noValidate>
        <h2 className="section-title">{t('readings.manualTitle')}</h2>

        <div className="field-grid field-grid-two">
          <div className="field-group">
            <label htmlFor="reading-kind" className="field-label">
              {t('readings.kindLabel')}
            </label>
            <select
              id="reading-kind"
              className="select-input"
              value={selectedKind}
              disabled={isSavingManual}
              onChange={(e) => {
                setSelectedKind(e.target.value as ReadingKind)
                setFormError(null)
              }}
            >
              {READING_CONFIGS.map((cfg) => (
                <option key={cfg.kind} value={cfg.kind}>
                  {t(cfg.labelKey)} ({cfg.unit})
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="reading-value" className="field-label">
              {t('readings.valueLabel')} ({activeConfig.unit})
            </label>
            <input
              id="reading-value"
              type="number"
              min={activeConfig.min}
              max={activeConfig.max}
              step={activeConfig.step}
              className={`text-input${formError ? ' has-error' : ''}`}
              placeholder={activeConfig.placeholder}
              value={rawValue}
              disabled={isSavingManual}
              onChange={(e) => {
                setRawValue(e.target.value)
                if (formError) setFormError(null)
              }}
              aria-invalid={Boolean(formError)}
            />
            <span className="field-hint">
              {activeConfig.min}–{activeConfig.max} {activeConfig.unit}
            </span>
            {formError && (
              <span className="field-error" role="status">
                {formError}
              </span>
            )}
          </div>
        </div>

        <div className="btn-row">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSavingManual || isGenerating}
          >
            {isSavingManual ? t('readings.addingBtn') : t('readings.addBtn')}
          </button>
        </div>
      </form>

      {isLoading && (
        <div className="card" role="status">
          {t('readings.loading')}
        </div>
      )}

      {loadError && (
        <div className="notice-box" role="alert">
          {loadError}
        </div>
      )}

      {!isLoading && !loadError && (
        <ReadingsChartsPanel
          readings={readings}
          emptyMessage={t('readings.empty')}
        />
      )}
    </div>
  )
}
