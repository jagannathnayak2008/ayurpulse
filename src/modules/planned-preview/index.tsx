import type { AppModule, ModuleTone } from '../../app/moduleTypes'
import { useModuleRuntime } from '../../app/ModuleRuntimeContext'
import { Badge, Button, Card, Notice, PageHeader } from '../../components/ui'
import type { TranslationKey } from '../../i18n/en'
import { useTranslation } from '../../i18n/useTranslation'

interface PlannedModuleViewProps {
  titleKey: TranslationKey
  descKey: TranslationKey
  tone: ModuleTone
}

function PlannedModuleView({ titleKey, descKey, tone }: PlannedModuleViewProps) {
  const { t } = useTranslation()
  const { navigate } = useModuleRuntime()

  return (
    <div className="stack-lg">
      <PageHeader
        title={t(titleKey)}
        actions={<Badge tone={tone}>{t('planned.badge')}</Badge>}
      />

      <Card className="stack-md">
        <p style={{ margin: 0 }}>{t(descKey)}</p>
        <Notice tone="info">{t('shell.previewNotice')}</Notice>
        <div className="btn-row">
          <Button variant="primary" onClick={() => navigate('landing')}>
            {t('planned.goHome')}
          </Button>
        </div>
      </Card>
    </div>
  )
}

export const pharmacyModule: AppModule = {
  id: 'pharmacy-orders',
  route: 'pharmacy',
  labelKey: 'nav.pharmacy',
  section: 'quickmeds',
  roles: ['pharmacy', 'patient', 'admin'],
  tone: 'quickmeds',
  isPlanned: true,
  element: (
    <PlannedModuleView
      titleKey="planned.pharmacyTitle"
      descKey="planned.pharmacyDesc"
      tone="quickmeds"
    />
  ),
}

export const farmerModule: AppModule = {
  id: 'agri-tools',
  route: 'agri',
  labelKey: 'nav.agri',
  section: 'agri',
  roles: ['farmer', 'admin'],
  tone: 'agri',
  isPlanned: true,
  element: (
    <PlannedModuleView
      titleKey="planned.farmerTitle"
      descKey="planned.farmerDesc"
      tone="agri"
    />
  ),
}

export const buyerModule: AppModule = {
  id: 'marketplace-browse',
  route: 'marketplace',
  labelKey: 'nav.marketplace',
  section: 'marketplace',
  roles: ['buyer', 'farmer', 'admin'],
  tone: 'marketplace',
  isPlanned: true,
  element: (
    <PlannedModuleView
      titleKey="planned.buyerTitle"
      descKey="planned.buyerDesc"
      tone="marketplace"
    />
  ),
}

export const healthWorkerModule: AppModule = {
  id: 'field-queue',
  route: 'field-queue',
  labelKey: 'nav.fieldQueue',
  section: 'health',
  roles: ['health_worker', 'admin'],
  tone: 'health',
  isPlanned: true,
  element: (
    <PlannedModuleView
      titleKey="planned.healthWorkerTitle"
      descKey="planned.healthWorkerDesc"
      tone="health"
    />
  ),
}

export const adminModule: AppModule = {
  id: 'admin-logs',
  route: 'admin',
  labelKey: 'nav.admin',
  section: 'platform',
  roles: ['admin'],
  tone: 'admin',
  isPlanned: true,
  element: (
    <PlannedModuleView
      titleKey="planned.adminTitle"
      descKey="planned.adminDesc"
      tone="admin"
    />
  ),
}
