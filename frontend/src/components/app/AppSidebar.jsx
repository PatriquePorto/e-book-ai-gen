import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  LibraryBig,
  LogOut,
  Sparkles,
} from 'lucide-react'
import Logo from '../ui/Logo'
import { initials } from '../../lib/format'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/generate', label: 'Gerar e-book', icon: Sparkles },
  { to: '/ebooks', label: 'Meus e-books', icon: LibraryBig },
]

export default function AppSidebar({ user, onNavigate, onSignOut }) {
  return (
    <div className="flex h-full flex-col">
      <Logo to="/dashboard" />

      <nav className="mt-9 space-y-1" aria-label="Navegação principal">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70 ${
                isActive
                  ? 'bg-pine-800 text-paper-50 shadow-button'
                  : 'text-ink-600 hover:bg-white hover:text-ink-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className={
                    isActive
                      ? 'text-paper-50'
                      : 'text-ink-400 group-hover:text-ink-600'
                  }
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-2xl border border-line bg-white/70 p-3 shadow-input">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pine-100 text-[11px] font-semibold text-pine-800">
              {initials(user?.name, user?.email)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium text-ink-900">
                {user?.name || 'Sua conta'}
              </p>
              {user?.email ? (
                <p className="truncate text-[11px] text-ink-500">
                  {user.email}
                </p>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-line bg-paper-50 text-[12px] font-medium text-ink-600 transition-colors duration-150 ease-smooth hover:border-danger/30 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-800/70"
          >
            <LogOut size={14} strokeWidth={1.9} aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>
    </div>
  )
}
