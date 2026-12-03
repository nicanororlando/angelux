// Single source of truth for Angelux design tokens.
// theme.css mirrors these values for Tailwind; tokens.test.ts keeps both in sync.

const light = {
  white: '#ffffff',
  ink: '#111a15',
  'ink-muted': '#3b4540',
  'ink-subtle': '#5e6862',
  surface: '#ffffff',
  'surface-subtle': '#f8f9f7',
  'surface-muted': '#f1f3f0',
  border: '#e2e6e1',
  'border-strong': '#c9d0ca',
  primary: '#165a3c',
  'primary-hover': '#114a31',
  'primary-soft': '#e0eee6',
  'primary-foreground': '#ffffff',
  lime: '#c4f43f',
  'lime-hover': '#d4fa72',
  'lime-foreground': '#111a15',
  teal: '#0e7268',
  'teal-soft': '#ddf2ef',
  'lavender-soft': '#e8eafc',
  'amber-soft': '#fdf1c8',
  'sky-soft': '#def0f9',
  'rose-soft': '#fce6f0',
  deep: '#12382a',
  'deep-end': '#08190f',
  glow: '#46be7d',
  error: '#b42318',
} as const

export type ColorToken = keyof typeof light
export type ThemeName = 'light' | 'dark'

// Proposal from design-system.md › Dark theme; lime, deep, and glow stay the same in both themes.
const dark: Record<ColorToken, string> = {
  ...light,
  ink: '#f2f5f3',
  'ink-muted': '#c3cbc6',
  'ink-subtle': '#9aa49e',
  surface: '#0a0a0c',
  'surface-subtle': '#111413',
  'surface-muted': '#181c1a',
  border: '#262b28',
  'border-strong': '#3a413c',
  primary: '#5fd394',
  'primary-hover': '#7ae0a8',
  'primary-soft': '#12382a',
  'primary-foreground': '#08190f',
  teal: '#4fd1c5',
  'teal-soft': '#0f2d2a',
  'lavender-soft': '#1d2040',
  'amber-soft': '#33290b',
  'sky-soft': '#0f2936',
  'rose-soft': '#371a28',
  error: '#f97066',
}

export const colors: Record<ThemeName, Record<ColorToken, string>> = { light, dark }

// shadcn/ui semantic names, as aliases of Angelux colors (design-system.md, DEC-011).
export const shadcnAliases = {
  background: 'surface',
  foreground: 'ink',
  card: 'surface',
  'card-foreground': 'ink',
  popover: 'surface',
  'popover-foreground': 'ink',
  muted: 'surface-muted',
  'muted-foreground': 'ink-subtle',
  accent: 'surface-subtle',
  'accent-foreground': 'ink',
  secondary: 'surface-muted',
  'secondary-foreground': 'ink',
  destructive: 'error',
  input: 'border-strong',
  ring: 'primary',
  'chart-1': 'primary',
  'chart-2': 'teal',
  'chart-3': 'ink-subtle',
} as const satisfies Record<string, ColorToken>

export const tokens = {
  color: light,
  font: {
    sans: "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
    mono: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
  text: {
    display: {
      size: 'clamp(2.5rem, 5vw, 4rem)',
      lineHeight: '1',
      letterSpacing: '-0.045em',
      fontWeight: '600',
    },
    title: {
      size: 'clamp(2rem, 3.6vw, 3rem)',
      lineHeight: '1.05',
      letterSpacing: '-0.035em',
      fontWeight: '600',
    },
    subtitle: { size: '1.5rem', lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '600' },
    card: { size: '1.125rem', lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' },
    lead: {
      size: 'clamp(1.08rem, 1.4vw, 1.22rem)',
      lineHeight: '1.45',
      letterSpacing: '0em',
      fontWeight: '400',
    },
    eyebrow: { size: '0.8125rem', lineHeight: '1.2', letterSpacing: '0.08em', fontWeight: '500' },
  },
  radius: {
    chip: '6px',
    control: '10px',
    card: '20px',
    panel: '28px',
  },
  shadow: {
    card: '0 1px 2px rgb(17 26 21 / 0.04), 0 8px 24px -12px rgb(17 26 21 / 0.12)',
    'card-hover': '0 2px 4px rgb(17 26 21 / 0.04), 0 24px 48px -24px rgb(17 26 21 / 0.22)',
    panel: '0 32px 64px -24px rgb(0 0 0 / 0.45)',
  },
  ease: {
    soft: 'cubic-bezier(0.23, 1, 0.32, 1)',
  },
  duration: {
    fast: 200,
    base: 350,
    slow: 550,
  },
  container: {
    site: '1200px',
    wide: '1400px',
  },
  breakpoint: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
  },
  layout: {
    headerHeight: 72,
  },
} as const
