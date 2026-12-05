import { SAFETY_NOTICE, ScreenId } from '../../types/case'

interface LandingScreenProps {
  onNavigate: (screen: ScreenId) => void
  caseCount: number
}

export function LandingScreen({ onNavigate, caseCount }: LandingScreenProps) {
  return (
    <div className="stack-lg">
      <section className="hero-card stack-md">
        <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
          Day 1 Prototype &bull; Made-up Demo Data
        </span>
        <h1 className="page-title">
          Structured symptom intake with immediate emergency routing
        </h1>
        <p className="page-subtitle">
          AyurPulse helps patients share made-up intake notes before a doctor
          review, screens for emergency warning signs first, and keeps every
          record in your browser for this Day 1 demo.
        </p>
        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('form')}
          >
            Start Patient Form
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('records')}
          >
            My Records ({caseCount})
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('doctor')}
          >
            Doctor Dashboard
          </button>
        </div>
      </section>

      <div className="notice-box" role="note">
        <strong>Safety &amp; scope notice:</strong> {SAFETY_NOTICE} This Day 1
        prototype does not provide diagnoses or medicine suggestions.
      </div>

      <section className="feature-grid" aria-label="Day 1 features">
        <div className="card stack-sm">
          <h2 className="section-title">1. Emergency Screening</h2>
          <p className="page-subtitle">
            Warning checkboxes at the top of the intake form screen for chest
            pain, severe difficulty breathing, and fainting with a direct Call
            112 alert.
          </p>
        </div>

        <div className="card stack-sm">
          <h2 className="section-title">2. Patient Intake &amp; Records</h2>
          <p className="page-subtitle">
            Simple intake fields for made-up name, age, problem, and duration,
            saved locally in your browser under My Records.
          </p>
        </div>

        <div className="card stack-sm">
          <h2 className="section-title">3. Doctor Dashboard</h2>
          <p className="page-subtitle">
            Urgent cases appear first so clinicians can review and post replies
            clearly labelled &ldquo;Demo reply&rdquo;.
          </p>
        </div>
      </section>
    </div>
  )
}
