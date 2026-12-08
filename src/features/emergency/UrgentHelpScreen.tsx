import { TranslationKey } from '../../i18n/en'
import { useTranslation } from '../../i18n/useTranslation'
import { WarningKey } from '../../types/case'

interface UrgentHelpScreenProps {
  warnings: WarningKey[]
  emergencyTerms?: string[]
  isOutOfScopeEscalation?: boolean
  caseSaved: boolean
  onBack: () => void
  onOpenDoctor: () => void
}

const WARNING_KEY_MAP: Record<WarningKey, TranslationKey> = {
  chestPain: 'warnings.chestPain',
  severeBreathing: 'warnings.severeBreathing',
  fainting: 'warnings.fainting',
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

  return (
    <section className="emergency-screen stack-lg" role="alert">
      <div className="stack-sm">
        <span
          className="badge badge-emergency"
          style={{ alignSelf: 'flex-start' }}
        >
          {t('urgent.badge')}
        </span>
        <h1 className="page-title">{t('urgent.title')}</h1>
        <p style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>
          {isOutOfScopeEscalation
            ? t('urgent.outOfScope')
            : t('urgent.defaultMessage')}
        </p>
      </div>

      {(warnings.length > 0 || emergencyTerms.length > 0) && (
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #dc2626',
            borderRadius: '10px',
            padding: '0.9rem 1rem',
          }}
        >
          <strong>{t('urgent.indicatorsTitle')}</strong>
          <ul style={{ margin: '0.45rem 0 0', paddingLeft: '1.25rem' }}>
            {warnings.map((key) => (
              <li key={key}>
                {WARNING_KEY_MAP[key] ? t(WARNING_KEY_MAP[key]) : key}
              </li>
            ))}
            {emergencyTerms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      )}

      {caseSaved && <p style={{ margin: 0 }}>{t('urgent.savedNote')}</p>}

      <div className="btn-row">
        <a href="tel:112" className="btn btn-emergency">
          {t('urgent.call112')}
        </a>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          {t('urgent.back')}
        </button>
        {caseSaved && (
          <button
            type="button"
            className="btn btn-subtle"
            onClick={onOpenDoctor}
          >
            {t('urgent.viewDoctor')}
          </button>
        )}
      </div>
    </section>
  )
}
