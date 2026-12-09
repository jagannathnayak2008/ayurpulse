import { ReactNode } from 'react'

export type BadgeTone =
  | 'health'
  | 'quickmeds'
  | 'agri'
  | 'marketplace'
  | 'admin'
  | 'danger'
  | 'warn'
  | 'prakriti'
  | 'demo'

interface BadgeProps {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}

export function Badge({
  tone = 'health',
  className = '',
  children,
}: BadgeProps) {
  const toneClass = tone === 'demo' ? 'badge-demo' : `ui-badge-${tone}`
  return (
    <span
      className={`ui-badge ${toneClass}${className ? ` ${className}` : ''}`}
    >
      {children}
    </span>
  )
}

export const Chip = Badge
