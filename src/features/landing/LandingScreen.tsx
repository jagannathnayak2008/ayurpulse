import { useTranslation } from '../../i18n/useTranslation'
import type { ScreenId } from '../../types/case'
import { Badge, Button, Card, Notice, PageHeader } from '../../components/ui'

interface LandingScreenProps {
  onNavigate: (screen: ScreenId) => void
}

export function LandingScreen({ onNavigate }: LandingScreenProps) {
  const { t } = useTranslation()

  return (
    <div className="stack-lg">
      <Card className="hero-card stack-md">
        <div>
          <Badge tone="health">{t('landing.badge')}</Badge>
        </div>

        <PageHeader
          title={t('landing.headline')}
          subtitle={t('landing.subtitle')}
          actions={
            <Button variant="danger" onClick={() => onNavigate('urgent')}>
              {t('landing.emergencyBtn')}
            </Button>
          }
        />

        <div className="btn-row">
          <Button variant="primary" onClick={() => onNavigate('form')}>
            {t('landing.ctaForm')}
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('records')}>
            {t('landing.ctaRecords')}
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('doctor')}>
            {t('landing.ctaDoctor')}
          </Button>
        </div>
      </Card>

      <Notice tone="info">
        <strong>{t('landing.safetyLead')}</strong> {t('landing.safetyTail')}
      </Notice>

      <div className="feature-grid">
        <Card className="stack-sm">
          <h3 className="section-title">{t('landing.card1Title')}</h3>
          <p className="muted-text" style={{ margin: 0 }}>
            {t('landing.card1Body')}
          </p>
        </Card>

        <Card className="stack-sm">
          <h3 className="section-title">{t('landing.card2Title')}</h3>
          <p className="muted-text" style={{ margin: 0 }}>
            {t('landing.card2Body')}
          </p>
        </Card>

        <Card className="stack-sm">
          <h3 className="section-title">{t('landing.card3Title')}</h3>
          <p className="muted-text" style={{ margin: 0 }}>
            {t('landing.card3Body')}
          </p>
        </Card>
      </div>
    </div>
  )
}
