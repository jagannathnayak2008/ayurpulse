import { ReactNode } from 'react'
import { IntakeCase, WARNING_OPTIONS } from '../types/case'

interface CaseDetailsCardProps {
  intakeCase: IntakeCase
  children?: ReactNode
}

const WARNING_LABEL_MAP = Object.fromEntries(
  WARNING_OPTIONS.map((option) => [option.key, option.label])
)

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function CaseDetailsCard({
  intakeCase,
  children,
}: CaseDetailsCardProps) {
  return (
    <article
      className={`case-card stack-md${intakeCase.isUrgent ? ' is-urgent' : ''}`}
    >
      <div className="case-header">
        <div className="stack-sm">
          <h3 className="section-title">{intakeCase.patientName}</h3>
          <div className="case-meta">
            <span>Age: {intakeCase.age}</span>
            <span>Duration: {intakeCase.duration}</span>
            <span>Saved: {formatTimestamp(intakeCase.createdAt)}</span>
          </div>
        </div>

        {intakeCase.isUrgent ? (
          <span className="badge badge-emergency">Urgent warning</span>
        ) : (
          <span className="badge badge-green">No warning ticked</span>
        )}
      </div>

      {intakeCase.warnings.length > 0 && (
        <div className="emergency-box">
          <strong>Emergency warnings ticked:</strong>{' '}
          {intakeCase.warnings
            .map((key) => WARNING_LABEL_MAP[key] ?? key)
            .join(', ')}
        </div>
      )}

      <div>
        <strong>Reported problem:</strong>
        <p style={{ margin: '0.25rem 0 0' }}>{intakeCase.problem}</p>
      </div>

      {intakeCase.replies.length > 0 && (
        <div className="stack-sm">
          <strong>Replies</strong>
          <div className="reply-list">
            {intakeCase.replies.map((reply) => (
              <div key={reply.id} className="reply-item">
                <div className="reply-header">
                  <span className="badge badge-demo">{reply.label}</span>
                  <span className="muted-text">
                    {formatTimestamp(reply.createdAt)}
                  </span>
                </div>
                <p style={{ margin: 0 }}>{reply.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {children}
    </article>
  )
}
