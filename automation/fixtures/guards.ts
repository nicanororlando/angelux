import type { APIRequestContext, APIResponse } from '@playwright/test'
import type { Environment } from '../config/environments.ts'

export const WRITE_BLOCKED = 'write blocked in read-only environment'

/** Identity-provider login/token URLs allowed to POST in read-only environments (none yet). */
export const READONLY_AUTH_ALLOWLIST: string[] = []

const SAFE_METHODS = new Set(['GET', 'HEAD'])

export function assertReadonlyTags(env: Environment, tags: string[]): void {
  if (env.readonly && !tags.includes('@readonly')) throw new Error(WRITE_BLOCKED)
}

export function isBlockedRequest(env: Environment, method: string, url: string): boolean {
  if (!env.readonly || SAFE_METHODS.has(method.toUpperCase())) return false
  return !READONLY_AUTH_ALLOWLIST.some((allowed) => url.startsWith(allowed))
}

export function createDataFactory(env: Environment) {
  return {
    /** Synthetic ids carry the `auto-` prefix. */
    name(label: string): string {
      if (env.readonly) throw new Error(WRITE_BLOCKED)
      return `auto-${label}`
    },
  }
}

export interface ApiClientOptions {
  origin: string
  readonly: boolean
  header?: string
  token?: string
}

type CallOptions = { headers?: Record<string, string>; data?: unknown }

/**
 * Wraps `request`: refuses any URL outside the env origin, adds the edge-access header itself,
 * never follows redirects, and blocks writes in read-only environments.
 */
export function createApiClient(request: APIRequestContext, opts: ApiClientOptions) {
  const origin = new URL(opts.origin).origin

  async function send(
    method: string,
    target: string,
    options: CallOptions = {},
  ): Promise<APIResponse> {
    const url = new URL(target, origin)
    if (url.origin !== origin) throw new Error(`apiClient refuses origin ${url.origin}`)
    if (opts.readonly && !SAFE_METHODS.has(method)) throw new Error(WRITE_BLOCKED)
    const headers = { ...options.headers }
    if (opts.header && opts.token) headers[opts.header] = opts.token
    try {
      return await request.fetch(url.href, {
        method,
        headers,
        data: options.data,
        maxRedirects: 0,
      })
    } catch (error) {
      // Playwright's call log prints request headers: keep the secret out of reports
      const message = error instanceof Error ? error.message : String(error)
      throw new Error(opts.token ? message.replaceAll(opts.token, '***') : message)
    }
  }

  return {
    get: (target: string, options?: CallOptions) => send('GET', target, options),
    head: (target: string, options?: CallOptions) => send('HEAD', target, options),
    post: (target: string, options?: CallOptions) => send('POST', target, options),
  }
}

export type ApiClient = ReturnType<typeof createApiClient>
