import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { LocalWorkspace } from './LocalWorkspace'

function showFatal(message: string) {
  const rootEl = document.getElementById('root')
  if (rootEl) {
    rootEl.replaceChildren()
    const el = document.createElement('div')
    el.style.padding = '20px'
    el.style.color = 'red'
    el.style.fontFamily = 'sans-serif'
    el.textContent = message
    rootEl.appendChild(el)
  }
}

try {
  const rootEl = document.getElementById('root')
  if (!rootEl) {
    showFatal('Error: root element not found')
  } else {
    createRoot(rootEl).render(
      <StrictMode>
        <LocalWorkspace mode="sidepanel" />
      </StrictMode>
    )
  }
} catch (err) {
  console.error('React mount error:', err)
  showFatal('React failed to start')
}
