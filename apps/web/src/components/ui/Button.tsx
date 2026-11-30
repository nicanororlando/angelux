import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'lime' | 'outline' | 'ghost' | 'glass'
export type ButtonSize = 'sm' | 'md' | 'lg'

type BaseProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Decorative icon rendered after the label (hidden from assistive technology). */
  icon?: ReactNode
  className?: string
  children: ReactNode
}

type ButtonAsLinkProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & { href: string }

type ButtonAsButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & { href?: undefined }

export type ButtonProps = ButtonAsLinkProps | ButtonAsButtonProps

const baseClasses =
  'group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-[background-color,color,border-color,transform] duration-200 ease-soft active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
  lime: 'bg-lime text-lime-foreground hover:bg-lime-hover focus-visible:outline-lime',
  outline:
    'border border-border-strong bg-surface text-ink hover:border-ink-subtle hover:bg-surface-subtle',
  ghost: 'text-ink hover:bg-surface-muted',
  glass:
    'border border-white/25 bg-white/5 text-white backdrop-blur-sm hover:bg-white/12 focus-visible:outline-lime',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-6 text-[0.9375rem]',
  lg: 'h-[52px] px-[30px] text-[1.0625rem]',
}

function ButtonContent({ icon, children }: Pick<BaseProps, 'icon' | 'children'>) {
  return (
    <>
      {children}
      {icon && (
        <span
          aria-hidden="true"
          className="inline-flex transition-transform duration-200 ease-soft group-hover:translate-x-0.5 motion-reduce:transform-none"
        >
          {icon}
        </span>
      )}
    </>
  )
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', icon, className, children } = props
  const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className)

  if (props.href !== undefined) {
    const { variant: _v, size: _s, icon: _i, className: _c, children: _ch, ...anchorProps } = props
    return (
      <a {...anchorProps} className={classes}>
        <ButtonContent icon={icon}>{children}</ButtonContent>
      </a>
    )
  }

  const {
    variant: _v,
    size: _s,
    icon: _i,
    className: _c,
    children: _ch,
    type = 'button',
    ...buttonProps
  } = props
  return (
    <button {...buttonProps} type={type} className={classes}>
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </button>
  )
}
