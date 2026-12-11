import { NavLink, Outlet } from 'react-router-dom'

const links = [
  ['/', 'Главная'],
  ['/measurements', 'Мои параметры'],
  ['/projects', 'Мои проекты'],
  ['/equipment', 'Моё оборудование'],
  ['/fabrics', 'Справочник тканей'],
]

export default function Layout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center gap-x-8 gap-y-2">
          <NavLink to="/" className="text-2xl font-extrabold tracking-tight">🧵 SewCraft</NavLink>
          <nav className="flex flex-wrap gap-1 text-sm font-semibold">
            {links.slice(1).map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `rounded-full px-4 py-2 transition ${isActive ? 'bg-accent text-white' : 'text-muted hover:bg-sand'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10 md:py-14">
        <Outlet />
      </main>
    </div>
  )
}
