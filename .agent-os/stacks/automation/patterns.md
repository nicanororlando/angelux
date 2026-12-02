# automation code patterns (`automation-playwright`)

Read on demand when adding a fixture, a project, or a new kind of spec. One short example per block; follow the existing code of the same kind first.

## Environments

URLs come from `.agent-os/product/delivery.md`. API-only systems drop `web`.

```ts
// config/environments.ts
export type TargetEnv = 'local' | 'n2a' | 'n1' | 'prod';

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
const edge =
  process.env.EDGE_ACCESS_HEADER && process.env.EDGE_ACCESS_TOKEN
    ? { [process.env.EDGE_ACCESS_HEADER]: process.env.EDGE_ACCESS_TOKEN }
    : {};

export default defineConfig({
  testDir: '.',
  grep: env.readonly ? /@readonly/ : undefined,
  retries: process.env.CI ? 2 : 0,
  use: { trace: 'on-first-retry', extraHTTPHeaders: edge },
  projects: [
    { name: 'setup', testMatch: /setup\/.*\.setup\.ts/ },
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
// fixtures/test.ts: the only importer of @playwright/test
import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { resolveEnvironment } from '../config/environments';

const { name: envName, env } = resolveEnvironment();
const READONLY_AUTH_ALLOWLIST: RegExp[] = [/\/oauth2?\/token$/, /\/login$/]; // identity provider only
const isSafe = (method: string) => method === 'GET' || method === 'HEAD';
const allowed = (url: string) => READONLY_AUTH_ALLOWLIST.some((re) => re.test(url));

export const test = base.extend<{
  env: typeof env;
  readonlyGuard: void;
  apiClient: APIRequestContext;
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

  // 3. Traffic guard on the browser context
  context: async ({ context }, use) => {
    if (env.readonly) {
      await context.route('**/*', (route) => {
        const req = route.request();
        return isSafe(req.method()) || allowed(req.url()) ? route.continue() : route.abort();
      });
    }
    await use(context);
  },

  // 3. Traffic guard on API calls
  apiClient: async ({ playwright, extraHTTPHeaders }, use) => {
    const client = await playwright.request.newContext({ baseURL: env.api, extraHTTPHeaders });
    if (env.readonly) {
      const send = client.fetch.bind(client);
      client.fetch = (input, options) => {
        const method = (options?.method ?? 'GET').toUpperCase();
        if (!isSafe(method) && !allowed(String(input))) throw new Error(`write blocked in read-only environment: ${method}`);
        return send(input, options);
      };
    }
    await use(client);
    await client.dispose();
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

Guard the built-in `request` fixture the same way as `apiClient`, so its `get`/`post` shortcuts cannot bypass the traffic guard.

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
  const res = http.get(`${__ENV.BASE_URL}/api/health`, { headers });
  check(res, { 'status is 200': (r) => r.status === 200 });
}
```
