import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Theme from './context/themeContext.tsx'
import AuthProvider from './context/authContext.tsx'
import TaskSummaryProvider from './context/taskSummaryContext.tsx'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TaskSummaryProvider>
          <Theme>
            <Toaster position="top-right" />
            <App />
          </Theme>
        </TaskSummaryProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
