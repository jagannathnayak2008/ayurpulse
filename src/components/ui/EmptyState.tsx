import { ReactNode } from 'react'
import { Card } from './Card'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="stack-md">
      <h2 className="section-title">{title}</h2>
      <p className="page-subtitle">{description}</p>
      {action && <div className="btn-row">{action}</div>}
    </Card>
  )
}
