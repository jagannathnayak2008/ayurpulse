import { ReactNode } from 'react'
import { TranslationKey } from '../i18n/en'
import { useTranslation } from '../i18n/useTranslation'
import { IntakeCase, WarningKey } from '../types/case'
import { Badge, Card, Notice } from './ui'

interface CaseDetailsCardProps {
  intakeCase: IntakeCase
  headerBadge?: ReactNode
  children?: ReactNode
}

const WARNING_KEY_MAP: Record<WarningKey, TranslationKey> = {
  chestPain: 'warnings.chestPain',
  severeBreathing: 'warnings.severeBreathing',
  fainting: 'warnings.fainting',
}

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
  headerBadge,
  children,
}: CaseDetailsCardProps) {
  const { t } = useTranslation()

  return (
    <Card urgent={intakeCase.isUrgent} className="stack-md">
      <div className="case-header">
        <div className="stack-sm">
          <h3 className="section-title">{intakeCase.patientName}</h3>
          <div className="case-meta">
            <span>
              {t('card.age')} {intakeCase.age}
            </span>
            <span>
              {t('card.duration')} {intakeCase.duration}
            </span>
            <span>
              {t('card.saved')} {formatTimestamp(intakeCase.createdAt)}
            </span>
          </div>
        </div>

        <div className="btn-row">
          {headerBadge}
          {intakeCase.isUrgent ? (
            <Badge tone="danger">{t('card.urgentBadge')}</Badge>
          ) : (
            <Badge tone="health">{t('card.noWarningBadge')}</Badge>
          )}
        </div>
      </div>

      {intakeCase.warnings.length > 0 && (
        <Notice tone="emergency" role="alert">
          <strong>{t('card.warningsTicked')}</strong>{' '}
          {intakeCase.warnings
            .map((key) =>
              WARNING_KEY_MAP[key] ? t(WARNING_KEY_MAP[key]) : key
            )
            .join(', ')}
        </Notice>
      )}

      <div>
        <strong>{t('card.reportedProblem')}</strong>
        <p style={{ margin: '0.25rem 0 0', whiteSpace: 'pre-line' }}>
          {intakeCase.problem}
        </p>
      </div>

      {intakeCase.replies.length > 0 && (
        <div className="stack-sm">
          <strong>{t('card.repliesTitle')}</strong>
          <div className="reply-list">
            {intakeCase.replies.map((reply) => (
              <div key={reply.id} className="reply-item">
                <div className="reply-header">
                  <Badge tone="demo">{reply.label}</Badge>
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
    </Card>
  )
}
