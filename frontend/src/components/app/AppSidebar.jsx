import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  LayoutTemplate,
  LibraryBig,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react'
import Logo from '../ui/Logo'
import { initials } from '../../lib/format'

const NAV_SECTIONS = [
  {
    id: 'studio',
    label: 'Estúdio',
    items: [
      {
        to: '/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        match: (pathname) => pathname === '/dashboard',
      },
      {
        to: '/generate',
        label: 'Criar e-book',
        icon: Sparkles,
        match: (pathname) => pathname === '/generate',
      },
      {
        to: '/ebooks',
        label: 'Biblioteca',
        icon: LibraryBig,
        match: (pathname) =>
          pathname === '/ebooks' || pathname.startsWith('/ebooks/'),
      },
      {
        to: '/templates',
        label: 'Templates',
        icon: LayoutTemplate,
        match: (pathname) => pathname === '/templates',
      },
    ],
  },
  {
    id: 'account',
    label: 'Conta',
    items: [
      {
        to: '/settings',
        label: 'Configurações',
        icon: Settings,
        match: (pathname) => pathname === '/settings',
      },
    ],
  },
]

export default function AppSidebar({ user, onNavigate, onSignOut }) {
  const { pathname } = useLocation()

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <Logo to="/dashboard" />
        <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
          Studio
        </span>
      </div>

      <nav className="mt-8 flex-1" aria-label="Navegação principal">
        {NAV_SECTIONS.map((section, sectionIndex) => (
          <div
            key={section.id}
            className={sectionIndex > 0 ? 'mt-7' : undefined}
          >
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
              {section.label}
            </p>
            <ul className="mt-2 space-y-1">
              {section.items.map(({ to, label, icon: Icon, match }) => {
                const active = match(pathname)

                return (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 ${
                        active
                          ? 'bg-primary-100 text-primary-700 shadow-[inset_0_0_0_1px_rgba(82,102,184,0.12)]'
                          : 'text-ink-600 hover:bg-canvas hover:text-ink-900'
                      }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={active ? 2 : 1.8}
                        aria-hidden="true"
                        className={
                          active
                            ? 'text-primary-600'
                            : 'text-ink-400 transition-colors group-hover:text-ink-600'
                        }
                      />
                      {label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-2xl border border-line bg-canvas/70 p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-100 text-[11px] font-semibold text-primary-700">
              {initials(user?.name, user?.email)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-ink-900">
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
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white text-[12px] font-medium text-ink-600 transition-colors duration-150 ease-smooth hover:border-danger/25 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            <LogOut size={14} strokeWidth={1.9} aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>
    </div>
  )
}
