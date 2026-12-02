// k6 load script: BASE_URL=https://n2a.angelux.io k6 run perf/home.js
// Optional EDGE_ACCESS_HEADER/EDGE_ACCESS_TOKEN are sent on every request (they never leave BASE_URL).
import http from 'k6/http'
import { check } from 'k6'

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5173'

if (/^https:\/\/(www\.)?angelux\.io(\/|$)/.test(BASE_URL)) {
  throw new Error('perf/home.js never targets production')
}

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
}

const headers = {}
if (__ENV.EDGE_ACCESS_HEADER && __ENV.EDGE_ACCESS_TOKEN) {
  headers[__ENV.EDGE_ACCESS_HEADER] = __ENV.EDGE_ACCESS_TOKEN
}

export default function () {
  for (const path of ['/', '/version.json']) {
    // redirects: 0 so the edge secret never follows a redirect to another host
    const res = http.get(`${BASE_URL}${path}`, { headers, redirects: 0 })
    check(res, { [`${path} is 200`]: (r) => r.status === 200 })
  }
}
