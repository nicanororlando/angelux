import { expect, test } from '../fixtures/test.ts'

test.skip(!process.env.EXPECTED_VERSION, 'EXPECTED_VERSION is not set')

test(
  '/version.json reports the expected version',
  { tag: ['@smoke', '@readonly'] },
  async ({ apiClient }) => {
    const response = await apiClient.get('/version.json')
    expect(response.status()).toBe(200)
    expect(await response.json()).toEqual({ version: process.env.EXPECTED_VERSION })
  },
)
