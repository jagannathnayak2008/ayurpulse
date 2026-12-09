import { useCallback, useEffect, useState } from 'react'
import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { PrakritiSummaryCard } from '../../components/PrakritiSummaryCard'
import {
  Button,
  Card,
  EmptyState,
  Notice,
  PageHeader,
} from '../../components/ui'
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
      <PageHeader
        title={t('records.title')}
        subtitle={t('records.subtitle')}
        actions={
          <>
            <Button
              variant="secondary"
              disabled={isLoading || isLoadingPrakriti}
              onClick={() => void loadRecords()}
            >
              {isLoading || isLoadingPrakriti
                ? t('common.refreshing')
                : t('common.refresh')}
            </Button>
            <Button variant="primary" onClick={() => onNavigate('form')}>
              {t('records.newFormBtn')}
            </Button>
          </>
        }
      />

      <Notice tone="info">{t('common.safetyNotice')}</Notice>

      <Card className="stack-md">
        <div className="case-header">
          <h2 className="section-title">{t('records.prakritiTitle')}</h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate('prakriti')}
          >
            {latestPrakriti
              ? t('records.prakritiRetakeBtn')
              : t('records.prakritiTakeBtn')}
          </Button>
        </div>

        {isLoadingPrakriti && (
          <p className="muted-text" role="status">
            {t('records.prakritiLoading')}
          </p>
        )}

        {prakritiError && (
          <Notice tone="warn" role="alert">
            {prakritiError}
          </Notice>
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
      </Card>

      {isLoading && <Card role="status">{t('records.loading')}</Card>}

      {error && (
        <Notice tone="warn" role="alert">
          <strong>{t('records.errorPrefix')}</strong> {error}
        </Notice>
      )}

      {!isLoading && !error && cases.length === 0 && (
        <EmptyState
          title={t('records.emptyTitle')}
          description={
            signedIn
              ? t('records.emptySignedIn')
              : t('records.emptySignedOut')
          }
          action={
            <Button variant="primary" onClick={() => onNavigate('form')}>
              {t('records.goToForm')}
            </Button>
          }
        />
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
