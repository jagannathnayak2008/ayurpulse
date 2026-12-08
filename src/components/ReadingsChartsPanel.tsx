import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  READING_CONFIGS,
  computeReadingTrend,
  isOutsideTypicalRange,
} from '../features/readings/readingsRules'
import { useTranslation } from '../i18n/useTranslation'
import { HealthReading } from '../types/case'

interface ReadingsChartsPanelProps {
  readings: HealthReading[]
  emptyMessage: string
}

function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function ReadingsChartsPanel({
  readings,
  emptyMessage,
}: ReadingsChartsPanelProps) {
  const { t } = useTranslation()

  const grouped = READING_CONFIGS.map((cfg) => ({
    config: cfg,
    items: readings.filter((r) => r.kind === cfg.kind),
  })).filter((group) => group.items.length > 0)

  if (grouped.length === 0) {
    return (
      <div className="card">
        <p className="page-subtitle">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="readings-grid">
      {grouped.map(({ config, items }) => {
        const chartData = items.map((item) => ({
          dateLabel: formatShortDate(item.createdAt),
          value: item.value,
        }))
        const latest = items[items.length - 1]
        const trend = computeReadingTrend(items, config.kind)
        const needsDoctorReview = items.some((item) =>
          isOutsideTypicalRange(config.kind, item.value)
        )

        return (
          <article key={config.kind} className="card stack-md">
            <div className="case-header">
              <div className="stack-sm">
                <h3 className="section-title">{t(config.labelKey)}</h3>
                <span className="muted-text">
                  {t('readings.latest', {
                    value: latest.value,
                    unit: config.unit,
                  })}{' '}
                  &bull;{' '}
                  {t('readings.typicalRange', {
                    min: config.typicalMin,
                    max: config.typicalMax,
                    unit: config.unit,
                  })}
                </span>
              </div>

              <div className="btn-row">
                <span className="badge badge-green">
                  {t('readings.trendLabel')}{' '}
                  {trend
                    ? t(`readings.trend.${trend}`)
                    : t('readings.trend.insufficient')}
                </span>
                {needsDoctorReview && (
                  <span className="badge badge-demo">
                    {t('readings.showDoctor')}
                  </span>
                )}
              </div>
            </div>

            {needsDoctorReview && (
              <div className="notice-box" role="note">
                {t('readings.showDoctor')}
              </div>
            )}

            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#cfe0d8" />
                  <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} />
                  <YAxis
                    domain={['auto', 'auto']}
                    width={42}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={`${t(config.labelKey)} (${config.unit})`}
                    stroke="#0b4f3a"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0b4f3a' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>
        )
      })}
    </div>
  )
}
