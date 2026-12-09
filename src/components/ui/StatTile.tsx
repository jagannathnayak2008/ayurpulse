interface StatTileProps {
  label: string
  value: string | number
  sublabel?: string
}

export function StatTile({ label, value, sublabel }: StatTileProps) {
  return (
    <div className="ui-stat">
      <div className="ui-stat-label">{label}</div>
      <div className="ui-stat-value">{value}</div>
      {sublabel && <div className="muted-text">{sublabel}</div>}
    </div>
  )
}
