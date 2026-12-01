import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/app/theme/useTheme'
import { cn } from '@/lib/cn'

type ThemeToggleProps = {
  /** Accessible name; pressed means the dark theme is on (for example "Tema oscuro"). */
  label: string
  className?: string
}

export function ThemeToggle({ label, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const Icon = isDark ? Moon : Sun

  return (
    <button
      type="button"
      aria-pressed={isDark}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-control text-ink-muted transition-colors duration-200 ease-soft hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  )
}
