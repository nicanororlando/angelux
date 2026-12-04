# automation code patterns (`automation-playwright`)

Read on demand when adding a fixture, a project, or a new kind of spec. One short example per block; follow the existing code of the same kind first.

## Environments

URLs come from `.agent-os/product/delivery.md`. API-only systems drop `web`.

```ts
// config/environments.ts
export type TargetEnv = 'local' | 'n2a' | 'prod';

export interface Environment {
  web: string;
  api: string;
  readonly: boolean;
}

const environments: Record<TargetEnv, Environment> = {
  local: { web: 'http://localhost:5173', api: 'http://localhost:5173/api', readonly: false },
  n2a: { web: 'https://n2a.angelux.io', api: 'https://n2a.angelux.io/api', readonly: false },
  prod: { web: 'https://angelux.io', api: 'https://angelux.io/api', readonly: true },
};

export function resolveEnvironment(targetEnv = process.env.TARGET_ENV ?? 'local'): { name: TargetEnv; env: Environment } {
  if (!(targetEnv in environments)) throw new Error(`Unknown TARGET_ENV: ${targetEnv}`);
  const name = targetEnv as TargetEnv;
  const base = environments[name];
  const override = process.env.BASE_URL?.replace(/\/$/, '');
  if (!override) return { name, env: base };
  if (base.readonly) throw new Error('BASE_URL cannot override a read-only environment');
  return { name, env: { ...base, web: override, api: `${override}/api` } };
}
```

## Playwright config

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { resolveEnvironment } from './config/environments';

const { env } = resolveEnvironment();
// Traces record request headers and bodies and are uploaded with the report: never trace a run that holds the edge secret
const trace = process.env.EDGE_ACCESS_TOKEN ? 'off' : 'on-first-retry';

export default defineConfig({
  testDir: '.',
  grep: env.readonly ? /@readonly/ : undefined,
  retries: process.env.CI ? 2 : 0,
  // Never put secrets in extraHTTPHeaders: it sends them to every host the page calls (see Guards)
  use: { trace },
  projects: [
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/, use: { trace: 'off' } }, // types credentials
    {
      name: 'ui-desktop',
      testDir: 'tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], baseURL: env.web, storageState: '.auth/state.json' },
    },
    {
      name: 'ui-mobile',
      testDir: 'tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'], baseURL: env.web, storageState: '.auth/state.json' },
    },
    { name: 'api', testDir: 'tests/api', use: { baseURL: env.api } },
    { name: 'security', testDir: 'tests/security', use: { baseURL: env.web } },
  ],
});
```

## Guards

```ts
// fixtures/api-client.ts: the only way to call the API. Env origins only, no redirects, adds the edge secret itself
import type { APIRequestContext } from '@playwright/test';

export const isSafe = (method: string) => method === 'GET' || method === 'HEAD';
/** Exact identity-provider URLs that may be POSTed in read-only environments. Full URLs, never path patterns. */
export const READONLY_AUTH_ALLOWLIST: string[] = [];
export const isBlocked = (readonly: boolean, method: string, url: string) =>
  readonly && !isSafe(method) && !READONLY_AUTH_ALLOWLIST.includes(url.split('?')[0]);

const name = process.env.EDGE_ACCESS_HEADER;
const value = process.env.EDGE_ACCESS_TOKEN;
export const edge: Record<string, string> = name && value ? { [name]: value } : {};

type Options = Parameters<APIRequestContext['fetch']>[1];

export function createApiClient(request: APIRequestContext, apiUrl: string, readonly: boolean) {
  const base = new URL(apiUrl.replace(/\/?$/, '/'));
  const send = async (method: string, path: string, options: Options = {}) => {
    const url = new URL(path, base);
    if (url.origin !== base.origin) throw new Error(`apiClient refuses origin ${url.origin}`);
    if (isBlocked(readonly, method, url.href)) throw new Error(`write blocked in read-only environment: ${method}`);
    try {
      return await request.fetch(url.href, { ...options, method, headers: { ...options.headers, ...edge }, maxRedirects: 0 });
    } catch (error) {
      // Playwright's call log prints request headers: keep the secret out of reports
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(value ? message.replaceAll(value, '***') : message);
    }
  };
  return {
    get: (path: string, options?: Options) => send('GET', path, options),
    head: (path: string, options?: Options) => send('HEAD', path, options),
    post: (path: string, options?: Options) => send('POST', path, options),
    put: (path: string, options?: Options) => send('PUT', path, options),
    patch: (path: string, options?: Options) => send('PATCH', path, options),
    delete: (path: string, options?: Options) => send('DELETE', path, options),
  };
}
```

```ts
// fixtures/test.ts: the only importer of `test`
import { test as base, expect } from '@playwright/test';
import { resolveEnvironment } from '../config/environments';
import { createApiClient, edge, isBlocked } from './api-client';

const { name: envName, env } = resolveEnvironment();
const trusted = new Set([new URL(env.web).origin, new URL(env.api).origin]);

export const test = base.extend<{
  env: typeof env;
  readonlyGuard: void;
  apiClient: ReturnType<typeof createApiClient>;
  dataFactory: { create<T>(make: () => Promise<T>, cleanup: (item: T) => Promise<void>): Promise<T> };
}>({
  env: async ({}, use) => use({ ...env }),

  // 2. Auto fixture: any test without @readonly fails before its body runs
  readonlyGuard: [
    async ({}, use, testInfo) => {
      if (env.readonly && !testInfo.tags.includes('@readonly')) {
        throw new Error(`write blocked in read-only environment (${envName}): tag the test @readonly or move it`);
      }
      await use();
    },
    { auto: true },
  ],

  // 3. Browser traffic: block writes when read-only; add the edge secret to the env origins only.
  // route.fetch with maxRedirects: 0 keeps it off redirect targets (route.continue({ headers }) would not).
  // Responses are buffered: for a streaming (SSE) flow, use the platform's host-scoped bypass cookie instead.
  context: async ({ context }, use) => {
    await context.route('**/*', async (route) => {
      const req = route.request();
      if (isBlocked(env.readonly, req.method(), req.url())) return route.abort();
      if (Object.keys(edge).length === 0 || !trusted.has(new URL(req.url()).origin)) return route.fallback();
      try {
        const response = await route.fetch({ headers: { ...req.headers(), ...edge }, maxRedirects: 0 });
        return await route.fulfill({ response });
      } catch {
        return route.abort(); // never surface the error: its call log holds the headers
      }
    });
    await use(context);
  },

  // The built-in fixture would follow redirects and skip the guards
  request: async ({}, use) => {
    await use(new Proxy({} as never, { get: () => { throw new Error('use apiClient, not request'); } }));
  },

  apiClient: async ({ playwright }, use) => {
    const request = await playwright.request.newContext();
    await use(createApiClient(request, env.api, env.readonly));
    await request.dispose();
  },

  // 4. dataFactory throws in prod; elsewhere it cleans up what it created
  dataFactory: async ({}, use) => {
    const cleanups: Array<() => Promise<void>> = [];
    await use({
      async create(make, cleanup) {
        if (env.readonly) throw new Error('dataFactory is disabled in read-only environments');
        const item = await make();
        cleanups.push(() => cleanup(item));
        return item;
      },
    });
    for (const run of cleanups.reverse()) await run();
  },
});

export { expect };
```

Pages opened from a context you create yourself (`browser.newContext`) skip these guards: use the `context` and `page` fixtures. Add guard tests with two local servers: the secret reaches the env origin only, also across a cross-origin redirect, and a read-only client refuses writes.

## Specs

```ts
// tests/api/health.spec.ts
import { test, expect } from '../../fixtures/test';

test('health reports status and version', { tag: ['@smoke', '@readonly'] }, async ({ apiClient }) => {
  const res = await apiClient.get('health');
  expect(res.ok()).toBe(true);
  const body = await res.json();
  expect(body.status).toBe('UP');
  if (process.env.EXPECTED_VERSION) expect(body.version).toBe(process.env.EXPECTED_VERSION);
});
```

```ts
// tests/ui/home.spec.ts
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../fixtures/test';

test('home renders without accessibility violations', { tag: ['@smoke', '@readonly'] }, async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
});
```

```ts
// tests/api/{resource}.spec.ts: write flow with cleanup, never @readonly
import { test, expect } from '../../fixtures/test';

test('creates a {resource}', { tag: ['@regression'] }, async ({ apiClient, dataFactory }) => {
  const created = await dataFactory.create(
    async () => (await apiClient.post('{resources}', { data: { name: 'auto-{name}' } })).json(),
    async (item) => {
      await apiClient.delete(`{resources}/${item.id}`);
    },
  );
  expect(created.id).toBeTruthy();
});
```

```ts
// tests/security/abuse/{resource}.spec.ts: abuse case "user B reads or changes user A's {resource}"
// fixtures/test.ts adds `attackerClient`: an apiClient logged in as AUTOMATION_USER_B (same guards as apiClient)
import { test, expect } from '../../../fixtures/test';

test('another user cannot read or change a {resource}', { tag: ['@security', '@abuse'] }, async ({ apiClient, attackerClient, dataFactory }) => {
  const owned = await dataFactory.create(
    async () => (await apiClient.post('{resources}', { data: { name: 'auto-{name}' } })).json(),
    async (item) => {
      await apiClient.delete(`{resources}/${item.id}`);
    },
  );
  expect((await attackerClient.get(`{resources}/${owned.id}`)).status()).toBe(404);
  expect((await attackerClient.patch(`{resources}/${owned.id}`, { data: { name: 'auto-hijacked' } })).status()).toBe(404);
  expect((await attackerClient.delete(`{resources}/${owned.id}`)).status()).toBe(404);
  const after = await (await apiClient.get(`{resources}/${owned.id}`)).json();
  expect(after.name).toBe('auto-{name}'); // unchanged
});
```

## Performance

```js
// perf/health.js (k6)
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 10,
  duration: '1m',
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<500'] },
};

const headers = __ENV.EDGE_ACCESS_HEADER ? { [__ENV.EDGE_ACCESS_HEADER]: __ENV.EDGE_ACCESS_TOKEN } : {};

export default function () {
  // redirects: 0 so the edge secret never follows a redirect to another host
  const res = http.get(`${__ENV.BASE_URL}/api/health`, { headers, redirects: 0 });
  check(res, { 'status is 200': (r) => r.status === 200 });
}
```

```js
// perf/{flow}.js (k6): many users, each with its own synthetic account from PERF_USERS
import http from 'k6/http';
import { check } from 'k6';

const users = JSON.parse(__ENV.PERF_USERS || '[]');
const vus = Number(__ENV.PERF_VUS || 20);

export const options = {
  scenarios: {
    users: {
      executor: 'ramping-vus',
      stages: [
        { duration: '1m', target: vus },
        { duration: __ENV.PERF_DURATION || '5m', target: vus },
        { duration: '30s', target: 0 },
      ],
    },
  },
  thresholds: { http_req_failed: ['rate<0.01'], 'http_req_duration{flow:{flow}}': ['p(95)<500'] },
};

const edge = __ENV.EDGE_ACCESS_HEADER ? { [__ENV.EDGE_ACCESS_HEADER]: __ENV.EDGE_ACCESS_TOKEN } : {};
let token; // per virtual user

export default function () {
  if (!token) {
    const u = users[(__VU - 1) % users.length];
    const res = http.post('{token-url}', { username: u.user, password: u.password }); // identity provider: never send the edge secret there
    token = res.json('access_token');
  }
  const res = http.get(`${__ENV.BASE_URL}/api/v1/{resources}?limit=20`, {
    headers: { ...edge, Authorization: `Bearer ${token}` },
    redirects: 0,
    tags: { flow: '{flow}' },
  });
  check(res, { 'status is 200': (r) => r.status === 200 });
}
```
