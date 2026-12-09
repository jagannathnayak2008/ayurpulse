import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  urgent?: boolean
  selected?: boolean
}

export function Card({
  urgent = false,
  selected = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  const flags = `${urgent ? ' is-urgent' : ''}${selected ? ' is-selected' : ''}`
  return (
    <div
      className={`ui-card${flags}${className ? ` ${className}` : ''}`}
      {...rest}
    >
      {children}
    </div>
  )
}
