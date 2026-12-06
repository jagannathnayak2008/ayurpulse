import { SAFETY_NOTICE, ScreenId } from '../../types/case'

interface LandingScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function LandingScreen({ onNavigate }: LandingScreenProps) {
  return (
    <div className="stack-lg">
      <section className="hero-card stack-md">
        <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
          Made-up Demo Data Only
        </span>
        <h1 className="page-title">
          Your health story, ready before the doctor sees you.
        </h1>
        <p className="page-subtitle">
          Tell us what&apos;s wrong. We check for warning signs and organize your
          details for a doctor to review.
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
            My Records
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
        <strong>Safety &amp; made-up data notice:</strong> {SAFETY_NOTICE} Use
        made-up details only. This prototype does not provide diagnoses or
        medicine suggestions.
      </div>

      <section className="feature-grid" aria-label="Core features">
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
            visible under My Records for the signed-in patient.
          </p>
        </div>

        <div className="card stack-sm">
          <h2 className="section-title">3. Doctor Dashboard</h2>
          <p className="page-subtitle">
            Urgent cases appear first for signed-in doctors so they can review
            and post replies labelled &ldquo;Demo reply&rdquo;.
          </p>
        </div>
      </section>
    </div>
  )
}
