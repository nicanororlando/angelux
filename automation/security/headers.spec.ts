import { expect, test } from '../fixtures/test.ts'

test.skip(({ env }) => env.name === 'local', 'The header baseline applies to deployed environments')

test(
  'security header baseline',
  { tag: ['@smoke', '@security', '@readonly'] },
  async ({ apiClient, env }) => {
    const response = await apiClient.get('/')
    expect(response.status()).toBe(200)
    const h = response.headers()

    expect(h['strict-transport-security']).toBeDefined()
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(h['content-security-policy']).toContain("object-src 'none'")
    expect(h['x-content-type-options']).toBe('nosniff')
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(h['permissions-policy']).toBeDefined()
    expect(h['cross-origin-opener-policy']).toBe('same-origin')
    expect(h['x-frame-options']).toBe('DENY')
    expect(h['server'] ?? '').not.toMatch(/\d/)
    expect(h['x-powered-by']).toBeUndefined()

    if (env.name === 'n2a') expect(h['x-robots-tag']).toContain('noindex')
    else expect(h['x-robots-tag'] ?? '').not.toContain('noindex')
  },
)
