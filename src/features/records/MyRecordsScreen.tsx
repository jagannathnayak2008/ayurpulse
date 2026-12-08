import { useCallback, useEffect, useState } from 'react'
import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { PrakritiSummaryCard } from '../../components/PrakritiSummaryCard'
import { useTranslation } from '../../i18n/useTranslation'
import {
  getMyLatestPrakritiResult,
  getMyPatientCases,
} from '../../services/caseService'
import { IntakeCase, PrakritiResult, ScreenId } from '../../types/case'

interface MyRecordsScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function MyRecordsScreen({ onNavigate }: MyRecordsScreenProps) {
  const { t } = useTranslation()
  const [cases, setCases] = useState<IntakeCase[]>([])
  const [signedIn, setSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [latestPrakriti, setLatestPrakriti] = useState<PrakritiResult | null>(
    null
  )
  const [isLoadingPrakriti, setIsLoadingPrakriti] = useState(true)
  const [prakritiError, setPrakritiError] = useState<string | null>(null)

  const loadRecords = useCallback(async () => {
    setIsLoading(true)
    setIsLoadingPrakriti(true)
    setError(null)
    setPrakritiError(null)

    const [casesResult, prakritiResult] = await Promise.allSettled([
      getMyPatientCases(),
      getMyLatestPrakritiResult(),
    ])

    if (casesResult.status === 'fulfilled') {
      setSignedIn(casesResult.value.signedIn)
      setCases(casesResult.value.cases)
    } else {
      setError(
        casesResult.reason instanceof Error
          ? casesResult.reason.message
          : 'Failed to load your records.'
      )
    }

    if (prakritiResult.status === 'fulfilled') {
      setLatestPrakriti(prakritiResult.value)
    } else {
      setPrakritiError(
        prakritiResult.reason instanceof Error
          ? prakritiResult.reason.message
          : 'Failed to load your Prakriti result.'
      )
    }

    setIsLoading(false)
    setIsLoadingPrakriti(false)
  }, [])

  useEffect(() => {
    void loadRecords()
  }, [loadRecords])

  return (
    <div className="stack-lg">
      <div className="case-header">
        <div className="stack-sm">
          <h1 className="page-title">{t('records.title')}</h1>
          <p className="page-subtitle">{t('records.subtitle')}</p>
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isLoading || isLoadingPrakriti}
            onClick={() => void loadRecords()}
          >
            {isLoading || isLoadingPrakriti
              ? t('common.refreshing')
              : t('common.refresh')}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('form')}
          >
            {t('records.newFormBtn')}
          </button>
        </div>
      </div>

      <div className="notice-box" role="note">
        {t('common.safetyNotice')}
      </div>

      <section className="card stack-md">
        <div className="case-header">
          <h2 className="section-title">{t('records.prakritiTitle')}</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('prakriti')}
          >
            {latestPrakriti
              ? t('records.prakritiRetakeBtn')
              : t('records.prakritiTakeBtn')}
          </button>
        </div>

        {isLoadingPrakriti && (
          <p className="muted-text" role="status">
            {t('records.prakritiLoading')}
          </p>
        )}

        {prakritiError && (
          <div className="notice-box" role="alert">
            {prakritiError}
          </div>
        )}

        {!isLoadingPrakriti && !prakritiError && !latestPrakriti && (
          <p className="page-subtitle">{t('records.prakritiEmpty')}</p>
        )}

        {!isLoadingPrakriti && !prakritiError && latestPrakriti && (
          <PrakritiSummaryCard
            vata={latestPrakriti.vata}
            pitta={latestPrakriti.pitta}
            kapha={latestPrakriti.kapha}
            dominant={latestPrakriti.dominant}
            createdAt={latestPrakriti.createdAt}
          />
        )}
      </section>

      {isLoading && (
        <div className="card" role="status">
          {t('records.loading')}
        </div>
      )}

      {error && (
        <div className="notice-box" role="alert">
          <strong>{t('records.errorPrefix')}</strong> {error}
        </div>
      )}

      {!isLoading && !error && cases.length === 0 && (
        <div className="card stack-md">
          <h2 className="section-title">{t('records.emptyTitle')}</h2>
          <p className="page-subtitle">
            {signedIn
              ? t('records.emptySignedIn')
              : t('records.emptySignedOut')}
          </p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('form')}
            >
              {t('records.goToForm')}
            </button>
          </div>
        </div>
      )}

      {!isLoading && cases.length > 0 && (
        <div className="stack-md">
          {cases.map((item) => (
            <CaseDetailsCard key={item.id} intakeCase={item} />
          ))}
        </div>
      )}
    </div>
  )
}
