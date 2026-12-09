export interface BarChartDatum {
  label: string
  value: number
}

interface SimpleBarChartProps {
  title: string
  items: readonly BarChartDatum[]
  emptyLabel: string
}

export function SimpleBarChart({
  title,
  items,
  emptyLabel,
}: SimpleBarChartProps) {
  const max = items.reduce((acc, item) => Math.max(acc, item.value), 0)

  return (
    <div className="ui-bar-chart">
      <div className="muted-text">{title}</div>
      {items.length === 0 ? (
        <div className="muted-text" style={{ marginTop: 6 }}>
          {emptyLabel}
        </div>
      ) : (
        <div className="ui-bar-row" role="img" aria-label={title}>
          {items.map((item, idx) => {
            const heightPct = max > 0 ? Math.max(12, Math.round((item.value / max) * 100)) : 20
            return (
              <div key={`${item.label}-${idx}`} className="ui-bar-col">
                <div
                  className="ui-bar-fill"
                  style={{ height: `${heightPct}%` }}
                  title={`${item.label}: ${item.value}`}
                />
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
