import { useTranslation } from '../../i18n/useTranslation'
import type { WarningKey } from '../../types/case'
import { Badge, Button, Notice, PageHeader } from '../../components/ui'

interface UrgentHelpScreenProps {
  warnings: WarningKey[]
  emergencyTerms?: string[]
  isOutOfScopeEscalation?: boolean
  caseSaved: boolean
  onBack: () => void
  onOpenDoctor: () => void
}

function getWarningLabelKey(warning: WarningKey) {
  switch (warning) {
    case 'chestPain':
      return 'warnings.chestPain' as const
    case 'severeBreathing':
      return 'warnings.severeBreathing' as const
    case 'fainting':
      return 'warnings.fainting' as const
  }
}

export function UrgentHelpScreen({
  warnings,
  emergencyTerms = [],
  isOutOfScopeEscalation = false,
  caseSaved,
  onBack,
  onOpenDoctor,
}: UrgentHelpScreenProps) {
  const { t } = useTranslation()

  const indicators = [
    ...warnings.map((w) => t(getWarningLabelKey(w))),
    ...emergencyTerms,
  ]

  return (
    <section className="emergency-screen stack-lg" aria-live="assertive">
      <PageHeader
        title={t('urgent.title')}
        actions={<Badge tone="danger">{t('urgent.badge')}</Badge>}
      />

      <p style={{ margin: 0, fontWeight: 500 }}>
        {isOutOfScopeEscalation ? t('urgent.outOfScope') : t('urgent.defaultMessage')}
      </p>

      {indicators.length > 0 && (
        <div className="stack-sm">
          <strong>{t('urgent.indicatorsTitle')}</strong>
          <div className="btn-row">
            {indicators.map((item) => (
              <Badge key={item} tone="danger">
                {item}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {caseSaved && (
        <Notice tone="warn" role="status">
          {t('urgent.savedNote')}
        </Notice>
      )}

      <div className="btn-row">
        <a className="ui-btn ui-btn-md ui-btn-danger" href="tel:112">
          {t('urgent.call112')}
        </a>
        <Button variant="secondary" onClick={onBack}>
          {t('urgent.back')}
        </Button>
        <Button variant="subtle" onClick={onOpenDoctor}>
          {t('urgent.viewDoctor')}
        </Button>
      </div>
    </section>
  )
}
