import { http, HttpResponse } from 'msw'

/** Mock contract for the upcoming contact service. */
export const CONTACT_ENDPOINT = '/api/contact'

export const handlers = [
  http.post(CONTACT_ENDPOINT, () =>
    HttpResponse.json(
      { id: crypto.randomUUID(), receivedAt: new Date().toISOString() },
      { status: 201 },
    ),
  ),
]
