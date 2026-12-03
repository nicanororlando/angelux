# web code patterns (`web-react`)

Read on demand when adding a new kind of building block. One short example per block; follow the existing code of the same feature first. Names in `{braces}` are illustrative.

## Variant component with tokens

Variant-to-class maps are `Record<Variant, string>` constants; classes are combined with `cn()`; colors, radii, shadows come from token utilities, never raw values.

```tsx
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary'

const variantClasses: Record<Variant, string> = {
  primary: 'bg-primary text-surface hover:bg-primary-hover',
  secondary: 'bg-surface text-ink border border-border hover:bg-surface-muted',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      className={cn('rounded-card px-5 py-2.5 font-medium shadow-card', variantClasses[variant], className)}
      {...props}
    />
  )
}
```

## Design tokens (paired edit)

`tokens.ts` is the source of truth; `theme.css` mirrors it for Tailwind; `tokens.test.ts` fails when they diverge. Every utility used in a component (`bg-surface`, `border-border`, `rounded-card`, `shadow-card`) needs its token: Tailwind silently emits nothing for an unknown one, and only the e2e axe scan catches it (contrast).

```ts
// src/styles/tokens.ts
export const colors = {
  primary: '#165a3c',
  primaryHover: '#114a31',
  surface: '#ffffff',
  surfaceMuted: '#f1f3f0',
  ink: '#111a15',
  border: '#e2e6e1',
} as const
```

```css
/* src/styles/theme.css */
@theme {
  --color-primary: #165a3c;
  --color-primary-hover: #114a31;
  --color-surface: #ffffff;
  --color-surface-muted: #f1f3f0;
  --color-ink: #111a15;
  --color-border: #e2e6e1;
  --radius-card: 20px;
  --shadow-card: 0 1px 2px rgb(17 26 21 / 0.04), 0 8px 24px -12px rgb(17 26 21 / 0.12);
}
```

## CSS layer order

```css
/* src/styles/index.css */
@layer theme, base, mui, components, utilities;
@import 'tailwindcss';
@import './theme.css';
```

## Material UI only through the theme


## ErrorBoundary + Suspense for optional or lazy UI

A failing lazy chunk or optional widget must not unmount the app. Fail closed.

```tsx
import { lazy, Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'

const OptionalWidget = lazy(() => import('./OptionalWidget'))

export function WidgetSlot() {
  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <OptionalWidget />
      </Suspense>
    </ErrorBoundary>
  )
}
```

Use a small static placeholder instead of `null` when the layout depends on the content.

## Service call (only place that calls `fetch`)

```ts
// src/services/contact.ts
export async function sendContact(payload: { email: string; message: string }): Promise<void> {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(`Contact request failed: ${response.status}`)
}
```

## MSW handlers and modes

```ts
// src/mocks/handlers.ts
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.post('/api/contact', () => HttpResponse.json({ ok: true }, { status: 201 })),
]
```

```ts
// src/mocks/server.ts (Node, used by Vitest: src/test/setup.ts starts it, errors on unhandled requests)
import { setupServer } from 'msw/node'
import { handlers } from './handlers'
export const server = setupServer(...handlers)

// src/mocks/browser.ts (browser worker, used only by `npm run dev:mock`)
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
export const worker = setupWorker(...handlers)
```

```tsx
// src/main.tsx: start the worker only when VITE_USE_MOCKS=true (set by `npm run dev:mock`)
async function enableMocks() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}
enableMocks().then(() => createRoot(document.getElementById('root')!).render(<App />))
```

`npm run dev` talks to the real API through the `/api` proxy; `npm run dev:mock` uses the worker. Generate `public/mockServiceWorker.js` once with `npx msw init public/ --save`.

## Tests

Vitest needs `globals: true` and `"types": ["vitest/globals"]` (the examples use `it`, `expect`, `vi` unimported) and `exclude: ['e2e/**']` so it skips the Playwright specs. `src/test/setup.ts` registers the matchers, types `toHaveNoViolations`:

```ts
import '@testing-library/jest-dom/vitest'
import * as axeMatchers from 'vitest-axe/matchers'
import type { AxeMatchers } from 'vitest-axe'
import { expect } from 'vitest'

declare module 'vitest' {
  interface Assertion extends AxeMatchers {}
}

expect.extend(axeMatchers)
```

With MSW, the same file runs the server lifecycle and errors on unhandled requests:

```ts
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from '@/mocks/server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

Component test with a `vitest-axe` check per visual state (audit `document.body` for portals):

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { Button } from '@/components/ui/Button'

it('calls onClick', async () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Send</Button>)
  await userEvent.click(screen.getByRole('button', { name: 'Send' }))
  expect(onClick).toHaveBeenCalledOnce()
})

it('has no accessibility violations (default)', async () => {
  const { container } = render(<Button>Send</Button>)
  expect(await axe(container)).toHaveNoViolations()
})

it('has no accessibility violations (disabled)', async () => {
  const { container } = render(<Button disabled>Send</Button>)
  expect(await axe(container)).toHaveNoViolations()
})
```

Per-test handler override for the failure path:

```ts
import { http, HttpResponse } from 'msw'
import { server } from '@/mocks/server'

server.use(http.post('/api/contact', () => new HttpResponse(null, { status: 500 })))
```

Mocked e2e flow with a real-browser axe scan (`e2e/contact.spec.ts`; MSW is not active here, so mock with `page.route()`):

```ts
import { test, expect } from './fixtures'

test('contact form shows success', async ({ page, makeAxeBuilder }) => {
  await page.route('**/api/contact', (route) => route.fulfill({ status: 201, json: { ok: true } }))
  await page.goto('/')
  await page.getByLabel('Email').fill('ana@example.com')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByRole('status')).toBeVisible()
  const results = await makeAxeBuilder().analyze()
  expect(results.violations).toEqual([])
})
```

## Accessibility reminders for new UI

- Decorative icons: `aria-hidden="true"`; interactive controls reachable and operable by keyboard; visible focus; `SkipLink` first in the shell
- New color pairs: check against the required contrast pairs in `.agent-os/product/design-system.md`
