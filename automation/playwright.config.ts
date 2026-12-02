import { defineConfig, devices } from '@playwright/test'
import { config } from 'dotenv'
import { resolveEnv } from './config/environments.ts'

config({ path: '.env.local', quiet: true })

const env = resolveEnv()
const ci = !!process.env.CI
// Traces record headers and cookies and are uploaded with the report: none while the edge secret is set
const trace = process.env.EDGE_ACCESS_TOKEN ? 'off' : 'on-first-retry'

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.ts',
  testIgnore: ['specs/**', 'node_modules/**'],
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 2 : 0,
  grep: env.readonly ? /@readonly/ : undefined,
  reporter: ci
    ? [['list'], ['html', { open: 'never' }], ['github']]
    : [['list'], ['html', { open: 'never' }]],
  // No extraHTTPHeaders: the edge-access secret stays scoped to the env origin (see fixtures).
  use: { baseURL: env.web, trace },
  projects: [
    { name: 'ui-desktop', testMatch: 'ui/**/*.spec.ts', use: { ...devices['Desktop Chrome'] } },
    { name: 'ui-mobile', testMatch: 'ui/**/*.spec.ts', use: { ...devices['Pixel 7'] } },
    { name: 'security', testMatch: 'security/**/*.spec.ts', use: { ...devices['Desktop Chrome'] } },
    // Local-only: proves the guards themselves; never part of n2a or prod runs.
    ...(env.name === 'local' ? [{ name: 'guards', testMatch: 'fixtures/**/*.spec.ts' }] : []),
  ],
})
