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
import EbookEditor from './pages/EbookEditor'
import EbookExport from './pages/EbookExport'
import EbookViewer from './pages/EbookViewer'
import GenerateEbook from './pages/GenerateEbook'
import Login from './pages/Login'
import MyEbooks from './pages/MyEbooks'
import NoPage from './pages/NoPage'
import Settings from './pages/Settings'
import SignUp from './pages/SignUp'
import TemplatesGallery from './pages/TemplatesGallery'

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

function RouteFallback() {
  return (
    <div
      role="status"
      aria-label="Carregando página"
      className="grid min-h-[100dvh] place-items-center bg-canvas text-[12px] font-medium uppercase tracking-[0.18em] text-ink-400"
    >
      E-bookFlow
    </div>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/landing" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/generate" element={<GenerateEbook />} />
              <Route path="/ebooks" element={<MyEbooks />} />
              <Route path="/ebooks/:id" element={<EbookViewer />} />
              <Route path="/ebooks/:id/editor" element={<EbookEditor />} />
              <Route path="/ebooks/:id/export" element={<EbookExport />} />
              <Route path="/templates" element={<TemplatesGallery />} />
              <Route path="/settings" element={<Settings />} />

              <Route path="/create" element={<Navigate to="/generate" replace />} />
              <Route path="/library" element={<Navigate to="/ebooks" replace />} />
            </Route>
          </Route>

          <Route path="*" element={<NoPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
