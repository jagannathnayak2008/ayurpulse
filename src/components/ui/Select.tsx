import { SelectHTMLAttributes } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean
}

export function Select({
  hasError = false,
  className = '',
  children,
  ...rest
}: SelectProps) {
  return (
    <select
      className={`select-input${hasError ? ' has-error' : ''}${
        className ? ` ${className}` : ''
      }`}
      {...rest}
    >
      {children}
    </select>
  )
}
