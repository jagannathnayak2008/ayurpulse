import { WARNING_OPTIONS, WarningKey } from '../../types/case'

interface UrgentHelpScreenProps {
  warnings: WarningKey[]
  emergencyTerms?: string[]
  escalationMessage?: string | null
  caseSaved: boolean
  onBack: () => void
  onOpenDoctor: () => void
}

const WARNING_LABEL_MAP = Object.fromEntries(
  WARNING_OPTIONS.map((option) => [option.key, option.label])
)

export function UrgentHelpScreen({
  warnings,
  emergencyTerms = [],
  escalationMessage = null,
  caseSaved,
  onBack,
  onOpenDoctor,
}: UrgentHelpScreenProps) {
  return (
    <section className="emergency-screen stack-lg" role="alert">
      <div className="stack-sm">
        <span className="badge badge-emergency" style={{ alignSelf: 'flex-start' }}>
          Emergency Alert
        </span>
        <h1 className="page-title">Seek Urgent Medical Help Now</h1>
        <p style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>
          {escalationMessage ||
            'One or more emergency warning signs were selected. Do not wait for an online reply—call emergency services or go to the nearest emergency hospital immediately.'}
        </p>
      </div>

      {(warnings.length > 0 || emergencyTerms.length > 0) && (
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #dc2626',
            borderRadius: '10px',
            padding: '0.9rem 1rem',
          }}
        >
          <strong>Emergency indicators detected:</strong>
          <ul style={{ margin: '0.45rem 0 0', paddingLeft: '1.25rem' }}>
            {warnings.map((key) => (
              <li key={key}>{WARNING_LABEL_MAP[key] ?? key}</li>
            ))}
            {emergencyTerms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      )}

      {caseSaved && (
        <p style={{ margin: 0 }}>
          Your urgent intake note has also been saved and placed at the top of
          the Doctor Dashboard.
        </p>
      )}

      <div className="btn-row">
        <a href="tel:112" className="btn btn-emergency">
          Call 112
        </a>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
        {caseSaved && (
          <button
            type="button"
            className="btn btn-subtle"
            onClick={onOpenDoctor}
          >
            View Doctor Dashboard
          </button>
        )}
      </div>
    </section>
  )
}
