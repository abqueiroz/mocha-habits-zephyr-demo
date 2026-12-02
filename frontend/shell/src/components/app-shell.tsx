import { NavLink, Outlet } from 'react-router'

const NAVIGATION = [
  { to: '/', label: 'Início', end: true },
  { to: '/goals', label: 'Metas' },
  { to: '/performance', label: 'Desempenho' },
  { to: '/settings', label: 'Configurações' },
]

/** Sidebar on desktop, tab bar on phones (Etapa 2 brings the Mocha styling). */
export function AppShell() {
  return (
    <div className="app-shell">
      <nav className="app-nav" aria-label="Principal">
        <span className="app-brand">Mocha</span>
        {NAVIGATION.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
