import { useCallback, useEffect, useState } from 'react'
import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { useTranslation } from '../../i18n/useTranslation'
import { getMyPatientCases } from '../../services/caseService'
import { IntakeCase, ScreenId } from '../../types/case'

interface MyRecordsScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function MyRecordsScreen({ onNavigate }: MyRecordsScreenProps) {
  const { t } = useTranslation()
  const [cases, setCases] = useState<IntakeCase[]>([])
  const [signedIn, setSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadRecords = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await getMyPatientCases()
      setSignedIn(result.signedIn)
      setCases(result.cases)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load your records.'
      )
    } finally {
      setIsLoading(false)
    }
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
            disabled={isLoading}
            onClick={() => void loadRecords()}
          >
            {isLoading ? t('common.refreshing') : t('common.refresh')}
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
