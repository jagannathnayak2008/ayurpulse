import { useTranslation } from '../../i18n/useTranslation'
import { ScreenId } from '../../types/case'

interface LandingScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function LandingScreen({ onNavigate }: LandingScreenProps) {
  const { t } = useTranslation()

  return (
    <div className="stack-lg">
      <section className="hero-card stack-md">
        <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
          {t('landing.badge')}
        </span>
        <h1 className="page-title">{t('landing.headline')}</h1>
        <p className="page-subtitle">{t('landing.subtitle')}</p>
        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('form')}
          >
            {t('landing.ctaForm')}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('records')}
          >
            {t('landing.ctaRecords')}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('doctor')}
          >
            {t('landing.ctaDoctor')}
          </button>
        </div>
      </section>

      <div className="notice-box" role="note">
        <strong>{t('landing.safetyLead')}</strong> {t('common.safetyNotice')}{' '}
        {t('landing.safetyTail')}
      </div>

      <section className="feature-grid" aria-label="Core features">
        <div className="card stack-sm">
          <h2 className="section-title">{t('landing.card1Title')}</h2>
          <p className="page-subtitle">{t('landing.card1Body')}</p>
        </div>

        <div className="card stack-sm">
          <h2 className="section-title">{t('landing.card2Title')}</h2>
          <p className="page-subtitle">{t('landing.card2Body')}</p>
        </div>

        <div className="card stack-sm">
          <h2 className="section-title">{t('landing.card3Title')}</h2>
          <p className="page-subtitle">{t('landing.card3Body')}</p>
        </div>
      </section>
    </div>
  )
}
