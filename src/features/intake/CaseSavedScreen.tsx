import { formatTimestamp } from '../../components/CaseDetailsCard'
import { IntakeCase, SAFETY_NOTICE, ScreenId } from '../../types/case'

interface CaseSavedScreenProps {
  savedCase: IntakeCase | null
  onNavigate: (screen: ScreenId) => void
}

export function CaseSavedScreen({
  savedCase,
  onNavigate,
}: CaseSavedScreenProps) {
  return (
    <div className="stack-lg">
      <section className="card stack-md">
        <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
          Saved Locally
        </span>
        <h1 className="page-title">Case Saved</h1>
        <p className="page-subtitle">
          Your made-up intake note has been saved in this browser and is now
          visible in My Records and the Doctor Dashboard.
        </p>

        {savedCase && (
          <ul className="summary-list">
            <li className="summary-row">
              <strong>Made-up name</strong>
              <span>{savedCase.patientName}</span>
            </li>
            <li className="summary-row">
              <strong>Age</strong>
              <span>{savedCase.age}</span>
            </li>
            <li className="summary-row">
              <strong>Duration</strong>
              <span>{savedCase.duration}</span>
            </li>
            <li className="summary-row">
              <strong>Problem</strong>
              <span>{savedCase.problem}</span>
            </li>
            <li className="summary-row">
              <strong>Saved at</strong>
              <span>{formatTimestamp(savedCase.createdAt)}</span>
            </li>
          </ul>
        )}

        <div className="notice-box" role="note">
          {SAFETY_NOTICE}
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('records')}
          >
            View My Records
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('form')}
          >
            Submit Another Case
          </button>
          <button
            type="button"
            className="btn btn-subtle"
            onClick={() => onNavigate('landing')}
          >
            Back to Landing
          </button>
        </div>
      </section>
    </div>
  )
}
