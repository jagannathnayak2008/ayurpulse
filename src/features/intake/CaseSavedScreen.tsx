import { formatTimestamp } from '../../components/CaseDetailsCard'
import { useTranslation } from '../../i18n/useTranslation'
import { IntakeCase, ScreenId } from '../../types/case'

interface CaseSavedScreenProps {
  savedCase: IntakeCase | null
  onNavigate: (screen: ScreenId) => void
}

export function CaseSavedScreen({
  savedCase,
  onNavigate,
}: CaseSavedScreenProps) {
  const { t } = useTranslation()

  return (
    <div className="stack-lg">
      <section className="card stack-md">
        <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
          {t('saved.badge')}
        </span>
        <h1 className="page-title">{t('saved.title')}</h1>
        <p className="page-subtitle">{t('saved.subtitle')}</p>

        {savedCase && (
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
              <strong>{t('saved.problem')}</strong>
              <span style={{ whiteSpace: 'pre-line' }}>{savedCase.problem}</span>
            </li>
            <li className="summary-row">
              <strong>{t('saved.savedAt')}</strong>
              <span>{formatTimestamp(savedCase.createdAt)}</span>
            </li>
          </ul>
        )}

        <div className="notice-box" role="note">
          {t('common.safetyNotice')}
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('records')}
          >
            {t('saved.viewRecords')}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('form')}
          >
            {t('saved.submitAnother')}
          </button>
          <button
            type="button"
            className="btn btn-subtle"
            onClick={() => onNavigate('landing')}
          >
            {t('saved.backLanding')}
          </button>
        </div>
      </section>
    </div>
  )
}
