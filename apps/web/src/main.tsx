import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/App'
import { bootstrapTheme } from '@/app/theme/theme'
import { reportError, startWebVitals } from '@/lib/telemetry'
import '@/styles/index.css'

bootstrapTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

startWebVitals()

// API mocks run only in `npm run dev:mock`; they start in the background so rendering never
// waits on the service worker. Production builds drop this branch.
if (import.meta.env.VITE_USE_MOCKS === 'true') {
  import('@/mocks/browser')
    .then(({ worker }) => worker.start({ onUnhandledFrame: 'bypass' }))
    .catch((error: unknown) => reportError(error, { source: 'mocks' }))
}
