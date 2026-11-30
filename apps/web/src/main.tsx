import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/App'
import { bootstrapTheme } from '@/app/theme/theme'
import '@/styles/index.css'

bootstrapTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
