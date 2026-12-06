import { Suspense, lazy, useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import './App.css'
import AppLayout from './components/app/AppLayout'
import RequireAuth from './components/app/RequireAuth'
import Dashboard from './pages/Dashboard'
import GenerateEbook from './pages/GenerateEbook'
import Login from './pages/Login'
import MyEbooks from './pages/MyEbooks'
import NoPage from './pages/NoPage'
import SignUp from './pages/SignUp'

const Landing = lazy(() => import('./pages/Landing'))

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash)
      if (target) {
        target.scrollIntoView({ block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

const App = () => {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Carregando…"
            className="min-h-[100dvh] bg-night-900"
          />
        }
      >
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/generate" element={<GenerateEbook />} />
              <Route path="/ebooks" element={<MyEbooks />} />
            </Route>
          </Route>

          <Route path="*" element={<NoPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
