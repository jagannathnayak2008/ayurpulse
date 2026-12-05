import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { IntakeCase, SAFETY_NOTICE, ScreenId } from '../../types/case'

interface MyRecordsScreenProps {
  cases: IntakeCase[]
  onNavigate: (screen: ScreenId) => void
}

export function MyRecordsScreen({ cases, onNavigate }: MyRecordsScreenProps) {
  return (
    <div className="stack-lg">
      <div className="case-header">
        <div className="stack-sm">
          <h1 className="page-title">My Records</h1>
          <p className="page-subtitle">
            Made-up intake records saved in this browser. Doctor responses
            appear below labelled &ldquo;Demo reply&rdquo;.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('form')}
        >
          New Patient Form
        </button>
      </div>

      <div className="notice-box" role="note">
        {SAFETY_NOTICE}
      </div>

      {cases.length === 0 ? (
        <div className="card stack-md">
          <h2 className="section-title">No saved cases yet</h2>
          <p className="page-subtitle">
            Complete the patient form with made-up details to see your saved
            record and any doctor demo replies here.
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
      ) : (
        <div className="stack-md">
          {cases.map((item) => (
            <CaseDetailsCard key={item.id} intakeCase={item} />
          ))}
        </div>
      )}
    </div>
  )
}
