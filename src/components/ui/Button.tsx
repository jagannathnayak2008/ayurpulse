import { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'subtle'
export type ButtonSize = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  const sizeClass = size === 'sm' ? ' ui-btn-sm' : ''
  return (
    <button
      type={type}
      className={`ui-btn ui-btn-${variant}${sizeClass}${className ? ` ${className}` : ''}`}
      {...rest}
    />
  )
}
