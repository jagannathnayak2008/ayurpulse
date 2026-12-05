import { FormEvent, useState } from 'react'
import { CaseDetailsCard } from '../../components/CaseDetailsCard'
import { IntakeCase, ScreenId } from '../../types/case'

interface DoctorDashboardScreenProps {
  cases: IntakeCase[]
  onAddReply: (caseId: string, replyText: string) => void
  onNavigate: (screen: ScreenId) => void
}

export function DoctorDashboardScreen({
  cases,
  onAddReply,
  onNavigate,
}: DoctorDashboardScreenProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({})

  const urgentCount = cases.filter((item) => item.isUrgent).length

  const handleReplySubmit = (
    event: FormEvent<HTMLFormElement>,
    caseId: string
  ) => {
    event.preventDefault()
    const text = (drafts[caseId] ?? '').trim()
    if (!text) {
      setReplyErrors((prev) => ({
        ...prev,
        [caseId]: 'Please write a reply before sending.',
      }))
      return
    }

    onAddReply(caseId, text)
    setDrafts((prev) => ({ ...prev, [caseId]: '' }))
    setReplyErrors((prev) => {
      const next = { ...prev }
      delete next[caseId]
      return next
    })
  }

  return (
    <div className="stack-lg">
      <div className="case-header">
        <div className="stack-sm">
          <h1 className="page-title">Doctor Dashboard</h1>
          <p className="page-subtitle">
            Urgent cases are listed first. Replies saved here appear in My
            Records labelled &ldquo;Demo reply&rdquo;.
          </p>
        </div>

        <div className="btn-row">
          <span className="badge badge-green">Total: {cases.length}</span>
          {urgentCount > 0 && (
            <span className="badge badge-emergency">
              Urgent: {urgentCount}
            </span>
          )}
        </div>
      </div>

      <div className="notice-box" role="note">
        Demo view: replies are saved only in this browser and are not real
        medical advice.
      </div>

      {cases.length === 0 ? (
        <div className="card stack-md">
          <h2 className="section-title">No patient cases submitted yet</h2>
          <p className="page-subtitle">
            Submit a made-up case in the Patient Form to test urgent sorting and
            demo replies.
          </p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('form')}
            >
              Open Patient Form
            </button>
          </div>
        </div>
      ) : (
        <div className="stack-md">
          {cases.map((item) => {
            const draft = drafts[item.id] ?? ''
            const error = replyErrors[item.id]
            return (
              <CaseDetailsCard key={item.id} intakeCase={item}>
                <form
                  className="stack-sm"
                  onSubmit={(e) => handleReplySubmit(e, item.id)}
                  noValidate
                >
                  <label
                    htmlFor={`reply-${item.id}`}
                    className="field-label"
                  >
                    Write demo reply
                  </label>
                  <textarea
                    id={`reply-${item.id}`}
                    rows={2}
                    className={`text-area${error ? ' has-error' : ''}`}
                    placeholder="Write a brief follow-up note (no diagnosis or medicine suggestions)"
                    value={draft}
                    onChange={(e) => {
                      setDrafts((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                      if (error) {
                        setReplyErrors((prev) => {
                          const next = { ...prev }
                          delete next[item.id]
                          return next
                        })
                      }
                    }}
                  />
                  {error && (
                    <span className="field-error" role="status">
                      {error}
                    </span>
                  )}
                  <div className="btn-row">
                    <button type="submit" className="btn btn-primary">
                      Send Demo Reply
                    </button>
                  </div>
                </form>
              </CaseDetailsCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
