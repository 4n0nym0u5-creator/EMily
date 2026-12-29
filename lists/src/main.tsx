import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { readLaunch } from './view'
import './index.css'

const launch = readLaunch()
document.documentElement.dataset.view = launch.view
document.body.dataset.view = launch.view

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = new URL('./sw.js', window.location.href)
    void navigator.serviceWorker.register(swUrl)
  })
}
