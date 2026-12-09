import { ReactNode } from 'react'

export type NoticeTone = 'info' | 'warn' | 'emergency'

interface NoticeProps {
  tone?: NoticeTone
  role?: 'note' | 'status' | 'alert'
  className?: string
  children: ReactNode
}

export function Notice({
  tone = 'info',
  role = 'note',
  className = '',
  children,
}: NoticeProps) {
  return (
    <div
      className={`ui-notice-${tone}${className ? ` ${className}` : ''}`}
      role={role}
    >
      {children}
    </div>
  )
}
