import AxeBuilder from '@axe-core/playwright'
import { test as base, expect } from '@playwright/test'
import { resolveEnv, type Environment } from '../config/environments.ts'
import {
  assertReadonlyTags,
  createApiClient,
  createDataFactory,
  isBlockedRequest,
  type ApiClient,
} from './guards.ts'

interface Fixtures {
  env: Environment
  apiClient: ApiClient
  dataFactory: ReturnType<typeof createDataFactory>
  makeAxeBuilder: () => AxeBuilder
  readonlyGuard: void
  trafficGuard: void
  edgeAccess: void
}

const edgeHeader = process.env.EDGE_ACCESS_HEADER
const edgeToken = process.env.EDGE_ACCESS_TOKEN

export const test = base.extend<Fixtures>({
  // eslint-disable-next-line no-empty-pattern
  env: async ({}, use) => use(resolveEnv()),

  apiClient: async ({ playwright, env }, use) => {
    const request = await playwright.request.newContext()
    await use(
      createApiClient(request, {
        origin: env.web,
        readonly: env.readonly,
        header: edgeHeader,
        token: edgeToken,
      }),
    )
    await request.dispose()
  },

  dataFactory: async ({ env }, use) => use(createDataFactory(env)),

  makeAxeBuilder: async ({ page }, use) =>
    use(() =>
      new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']),
    ),

  // Fails any test without @readonly before its body runs when the env is read-only.
  readonlyGuard: [
    async ({ env }, use, testInfo) => {
      assertReadonlyTags(env, testInfo.tags)
      await use()
    },
    { auto: true },
  ],

  // Aborts non-GET/HEAD browser requests when read-only; page errors fail the test.
  trafficGuard: [
    async ({ context, env }, use) => {
      const errors: string[] = []
      context.on('page', (page) => page.on('pageerror', (e) => errors.push(e.message)))
      await context.route('**/*', (route) => {
        const req = route.request()
        return isBlockedRequest(env, req.method(), req.url()) ? route.abort() : route.fallback()
      })
      await use()
      expect(errors, 'uncaught page errors').toEqual([])
    },
    { auto: true },
  ],

  // Host-scoped bypass cookie instead of a header: the secret never reaches browser requests.
  edgeAccess: [
    async ({ context, env, apiClient }, use) => {
      if (edgeHeader && edgeToken && env.name === 'n2a') {
        const res = await apiClient.get('/', { headers: { 'x-vercel-set-bypass-cookie': 'true' } })
        const host = new URL(env.web).hostname
        const cookies = res
          .headersArray()
          .filter((h) => h.name.toLowerCase() === 'set-cookie')
          .map((h) => parseSetCookie(h.value, host))
          .filter((c) => c !== null)
        await context.addCookies(cookies)
      }
      await use()
    },
    { auto: true },
  ],
})

function parseSetCookie(raw: string, host: string) {
  const [pair, ...attrs] = raw.split(';').map((s) => s.trim())
  const eq = pair.indexOf('=')
  if (eq < 1) return null
  const flags = attrs.map((a) => a.toLowerCase())
  const sameSite = flags.find((a) => a.startsWith('samesite='))?.split('=')[1]
  return {
    name: pair.slice(0, eq),
    value: pair.slice(eq + 1),
    domain: host, // always the env host, whatever the response claims
    path: '/',
    secure: flags.includes('secure'),
    httpOnly: flags.includes('httponly'),
    sameSite:
      sameSite === 'none'
        ? ('None' as const)
        : sameSite === 'strict'
          ? ('Strict' as const)
          : ('Lax' as const),
  }
}

export { expect }
