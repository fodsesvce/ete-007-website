import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import SectionRecovery from './components/SectionRecovery'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SectionRecovery><App /></SectionRecovery>
  </StrictMode>,
)
