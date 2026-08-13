import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { getPageMeta } from '@/app/pageMeta'

interface NavItem {
  to: string
  label: string
}

const NAV_SECTIONS: { label: string; items: NavItem[] }[] = [
  { label: 'Ventas', items: [{ to: '/presupuestos', label: 'Presupuestos' }] },
]

export function AppShell() {
  const location = useLocation()
  const { breadcrumb, action } = getPageMeta(location.pathname)

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <aside className="flex w-60 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-brand-600 text-sm font-semibold text-white">
            ME
          </div>
          <span className="font-semibold text-slate-800">Mini ERP</span>
        </div>

        <nav className="flex-1 space-y-4 p-3">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {section.label}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center rounded-md border-l-2 px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-transparent text-slate-600 hover:bg-slate-100'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <nav className="flex items-center gap-1.5 text-sm">
            {breadcrumb.map((crumb, index) => (
              <span key={crumb.label} className="flex items-center gap-1.5">
                {index > 0 && <span className="text-slate-300">›</span>}
                {crumb.to ? (
                  <Link to={crumb.to} className="text-slate-500 hover:text-brand-700">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-slate-800">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {action && (
              <Link
                to={action.to}
                className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
              >
                {action.label}
              </Link>
            )}
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-600">
              CL
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
