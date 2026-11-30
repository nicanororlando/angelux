import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { CONTACT_ENDPOINT } from '@/mocks/handlers'
import { server } from '@/mocks/server'

const post = (body: unknown) =>
  fetch(new URL(CONTACT_ENDPOINT, window.location.origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

describe('mock API handlers', () => {
  it('accepts a contact submission with 201 and an ISO 8601 receipt timestamp', async () => {
    const response = await post({ name: 'Ana', email: 'ana@empresa.example', message: 'Hola' })

    expect(response.status).toBe(201)
    const body = (await response.json()) as { id: string; receivedAt: string }
    expect(body.id).toEqual(expect.any(String))
    expect(new Date(body.receivedAt).toISOString()).toBe(body.receivedAt)
  })

  it('lets a test override a handler for the failure path', async () => {
    server.use(http.post(CONTACT_ENDPOINT, () => HttpResponse.json({}, { status: 503 })))
    const response = await post({})
    expect(response.status).toBe(503)
  })

  it('fails unhandled requests so every endpoint needs a handler', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(fetch(new URL('/api/unknown', window.location.origin))).rejects.toThrow()
    expect(log).toHaveBeenCalledWith(expect.stringContaining('without a matching request handler'))
    log.mockRestore()
  })
})
