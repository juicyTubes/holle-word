import { NavLink, Outlet } from 'react-router-dom'
import { useSimulateFailure } from '../lib/settings'

// 导航配置抽成数组，新增页面时只改这里和路由表。
// end: true 表示只有路径完全等于 "/" 时才高亮，否则访问 /todos 时首页也会亮。
const links = [
  { to: '/', label: '概览', end: true },
  { to: '/todos', label: '待办', end: false },
  { to: '/settings', label: '设置', end: false },
  { to: '/login', label: '登录', end: false },
]

// Layout 是所有页面共享的外壳：顶部导航 + 中间内容 + 底部信息。
export function Layout() {
  // 复用全局设置 Hook，顶栏状态和设置页开关始终保持同步。
  const failing = useSimulateFailure()

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="logo">
          Mini<span>Todo</span>
        </NavLink>

        <nav className="nav" aria-label="主导航">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              // NavLink 会自动判断当前路由是否激活。
              // 这里用它提供的 isActive 参数动态切换 class。
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <span className={failing ? 'net-bad' : 'net-ok'}>
          {failing ? '异常模拟中' : '网络正常'}
        </span>
      </header>

      <main className="main">
        {/* 子路由页面会渲染到这里；父布局不会因为页面切换而重新挂载。 */}
        <Outlet />
      </main>

      <footer className="footer">
        Vite · React · TypeScript · React Router · TanStack Query · MSW
      </footer>
    </div>
  )
}
