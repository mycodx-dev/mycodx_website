import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Ces from './pages/Ces'

// QR visitors load only the CES page, without home animations, API providers,
// language detection, external fonts, or the main site's style bundles.
createRoot(document.getElementById('root')!).render(<StrictMode><Ces /></StrictMode>)
