import { formatTimestamp } from './CaseDetailsCard'
import { TranslationKey } from '../i18n/en'
import { useTranslation } from '../i18n/useTranslation'
import { DominantDosha } from '../types/case'

interface PrakritiSummaryCardProps {
  vata: number
  pitta: number
  kapha: number
  dominant: DominantDosha
  createdAt?: string
}

const DOMINANT_KEY_MAP: Record<DominantDosha, TranslationKey> = {
  Vata: 'prakriti.dosha.Vata',
  Pitta: 'prakriti.dosha.Pitta',
  Kapha: 'prakriti.dosha.Kapha',
  Mixed: 'prakriti.dosha.Mixed',
}

const DESC_KEY_MAP: Record<DominantDosha, TranslationKey> = {
  Vata: 'prakriti.desc.Vata',
  Pitta: 'prakriti.desc.Pitta',
  Kapha: 'prakriti.desc.Kapha',
  Mixed: 'prakriti.desc.Mixed',
}

export function PrakritiSummaryCard({
  vata,
  pitta,
  kapha,
  dominant,
  createdAt,
}: PrakritiSummaryCardProps) {
  const { t } = useTranslation()

  const rows: Array<{ label: string; value: number }> = [
    { label: t('prakriti.dosha.Vata'), value: vata },
    { label: t('prakriti.dosha.Pitta'), value: pitta },
    { label: t('prakriti.dosha.Kapha'), value: kapha },
  ]

  return (
    <div className="stack-md">
      <div className="case-header">
        <div className="stack-sm">
          <span className="field-label">
            {t('prakriti.dominantLabel')}{' '}
            <span className="badge badge-demo">
              {t(DOMINANT_KEY_MAP[dominant])}
            </span>
          </span>
          {createdAt && (
            <span className="muted-text">
              {t('card.saved')} {formatTimestamp(createdAt)}
            </span>
          )}
        </div>
      </div>

      <p style={{ margin: 0 }}>{t(DESC_KEY_MAP[dominant])}</p>

      <div className="dosha-bars">
        {rows.map((row) => (
          <div key={row.label} className="dosha-bar-row">
            <div className="dosha-bar-label">
              <span>{row.label}</span>
              <span>{row.value}%</span>
            </div>
            <div
              className="dosha-bar-track"
              role="progressbar"
              aria-label={row.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={row.value}
            >
              <div
                className="dosha-bar-fill"
                style={{ width: `${row.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="notice-box" role="note">
        {t('prakriti.disclaimer')}
      </div>
    </div>
  )
}
