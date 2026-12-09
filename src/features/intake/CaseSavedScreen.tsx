import { useTranslation } from '../../i18n/useTranslation'
import type { IntakeCase, ScreenId } from '../../types/case'
import { Badge, Button, Card, EmptyState, PageHeader } from '../../components/ui'
import { formatTimestamp } from '../../components/CaseDetailsCard'

interface CaseSavedScreenProps {
  savedCase: IntakeCase | null
  onNavigate: (screen: ScreenId) => void
}

export function CaseSavedScreen({ savedCase, onNavigate }: CaseSavedScreenProps) {
  const { t } = useTranslation()

  if (!savedCase) {
    return (
      <div className="stack-lg">
        <PageHeader title={t('saved.title')} />
        <EmptyState
          title={t('records.emptyTitle')}
          description={t('records.emptySignedIn')}
          action={
            <Button variant="primary" onClick={() => onNavigate('form')}>
              {t('records.goToForm')}
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="stack-lg">
      <PageHeader
        title={t('saved.title')}
        subtitle={t('saved.subtitle')}
        actions={<Badge tone="health">{t('saved.badge')}</Badge>}
      />

      <Card className="stack-md">
        <ul className="summary-list">
          <li className="summary-row">
            <strong>{t('saved.name')}</strong>
            <span>{savedCase.patientName}</span>
          </li>
          <li className="summary-row">
            <strong>{t('saved.age')}</strong>
            <span>{savedCase.age}</span>
          </li>
          <li className="summary-row">
            <strong>{t('saved.duration')}</strong>
            <span>{savedCase.duration}</span>
          </li>
          <li className="summary-row">
            <strong>{t('saved.savedAt')}</strong>
            <span>{formatTimestamp(savedCase.createdAt)}</span>
          </li>
        </ul>

        <div className="stack-sm">
          <strong>{t('saved.problem')}</strong>
          <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{savedCase.problem}</p>
        </div>

        <div className="btn-row">
          <Button variant="primary" onClick={() => onNavigate('records')}>
            {t('saved.viewRecords')}
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('form')}>
            {t('saved.submitAnother')}
          </Button>
          <Button variant="subtle" onClick={() => onNavigate('landing')}>
            {t('saved.backLanding')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
