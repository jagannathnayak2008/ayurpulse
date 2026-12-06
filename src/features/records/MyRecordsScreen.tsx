import { useCallback, useEffect, useState } from 'react'
import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { getMyPatientCases } from '../../services/caseService'
import { IntakeCase, SAFETY_NOTICE, ScreenId } from '../../types/case'

interface MyRecordsScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function MyRecordsScreen({ onNavigate }: MyRecordsScreenProps) {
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
          <h1 className="page-title">My Records</h1>
          <p className="page-subtitle">
            Made-up intake records for the signed-in patient. Doctor responses
            appear below labelled &ldquo;Demo reply&rdquo;.
          </p>
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isLoading}
            onClick={() => void loadRecords()}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('form')}
          >
            New Patient Form
          </button>
        </div>
      </div>

      <div className="notice-box" role="note">
        {SAFETY_NOTICE}
      </div>

      {isLoading && (
        <div className="card" role="status">
          Loading your saved records...
        </div>
      )}

      {error && (
        <div className="notice-box" role="alert">
          <strong>Error loading records:</strong> {error}
        </div>
      )}

      {!isLoading && !error && cases.length === 0 && (
        <div className="card stack-md">
          <h2 className="section-title">No saved cases yet</h2>
          <p className="page-subtitle">
            {signedIn
              ? 'Submit a made-up case in the Patient Form to see your record and any doctor demo replies here.'
              : 'No patient session is active yet. Submit the Patient Form to start an anonymous session and save your first made-up case.'}
          </p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('form')}
            >
              Go to Patient Form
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
