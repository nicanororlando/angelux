import { createServer, type IncomingHttpHeaders, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, request, test } from '@playwright/test'
import { resolveEnv } from '../config/environments.ts'
import {
  WRITE_BLOCKED,
  assertReadonlyTags,
  createApiClient,
  createDataFactory,
  isBlockedRequest,
} from './guards.ts'

// Local-only `guards` project: proves the read-only guards before anything depends on them.
const prod = resolveEnv('prod')
const local = resolveEnv('local')

test.describe('read-only guards', () => {
  test('resolveEnv rejects an unknown TARGET_ENV', () => {
    expect(() => resolveEnv('staging')).toThrow(/Unknown TARGET_ENV/)
  })

  test('a readonly env fails an untagged test', () => {
    expect(() => assertReadonlyTags(prod, ['@smoke'])).toThrow(WRITE_BLOCKED)
    expect(() => assertReadonlyTags(prod, ['@smoke', '@readonly'])).not.toThrow()
    expect(() => assertReadonlyTags(local, [])).not.toThrow()
  })

  test('a readonly env blocks a POST but allows GET and HEAD', () => {
    expect(isBlockedRequest(prod, 'POST', `${prod.web}/x`)).toBe(true)
    expect(isBlockedRequest(prod, 'DELETE', `${prod.web}/x`)).toBe(true)
    expect(isBlockedRequest(prod, 'GET', `${prod.web}/x`)).toBe(false)
    expect(isBlockedRequest(prod, 'HEAD', `${prod.web}/x`)).toBe(false)
    expect(isBlockedRequest(local, 'POST', `${local.web}/x`)).toBe(false)
  })

  test('dataFactory throws when readonly', () => {
    expect(() => createDataFactory(prod).name('x')).toThrow(WRITE_BLOCKED)
    expect(createDataFactory(local).name('x')).toBe('auto-x')
  })
})

test.describe('apiClient origin scoping', () => {
  let origin: Server
  let other: Server
  const seen: IncomingHttpHeaders[] = []

  const listen = (server: Server) =>
    new Promise<string>((resolve) =>
      server.listen(0, '127.0.0.1', () =>
        resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`),
      ),
    )

  let originUrl = ''
  let otherUrl = ''

  test.beforeAll(async () => {
    other = createServer((req, res) => {
      seen.push(req.headers)
      res.end('other')
    })
    otherUrl = await listen(other)
    origin = createServer((req, res) => {
      if (req.url === '/redirect') {
        res.writeHead(302, { location: `${otherUrl}/landing` }).end()
      } else {
        seen.push(req.headers)
        res.end('origin')
      }
    })
    originUrl = await listen(origin)
  })

  test.afterAll(() => {
    origin.close()
    other.close()
  })

  const client = async () =>
    createApiClient(await request.newContext(), {
      origin: originUrl,
      readonly: false,
      header: 'x-edge-access',
      token: 'secret',
    })

  test('adds the header on the env origin only', async () => {
    seen.length = 0
    const api = await client()
    expect((await api.get('/ok')).status()).toBe(200)
    expect(seen[0]['x-edge-access']).toBe('secret')
  })

  test('refuses another origin', async () => {
    const api = await client()
    await expect(api.get(`${otherUrl}/steal`)).rejects.toThrow(/origin/)
  })

  test('a cross-origin redirect carries neither the header nor the cookie', async () => {
    seen.length = 0
    const api = await client()
    const res = await api.get('/redirect')
    expect(res.status()).toBe(302)
    expect(seen).toHaveLength(0)
  })

  test('a failed request does not print the secret', async () => {
    const api = createApiClient(await request.newContext(), {
      origin: 'http://127.0.0.1:1',
      readonly: false,
      header: 'x-edge-access',
      token: 'secret-token',
    })
    const error = await api.get('/x').catch((e: Error) => e)
    expect(String((error as Error).stack)).toContain('***')
    expect(String((error as Error).stack)).not.toContain('secret-token')
  })

  test('a readonly client refuses writes', async () => {
    const api = createApiClient(await request.newContext(), { origin: originUrl, readonly: true })
    await expect(api.post('/x')).rejects.toThrow(WRITE_BLOCKED)
  })
})
