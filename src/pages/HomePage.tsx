import { Link } from 'react-router-dom'
import { useTodos } from '../hooks/useTodos'
import { useSimulateFailure } from '../lib/settings'

interface StatCardProps {
  label: string
  value: number
  loading: boolean
}

// 统计卡片是纯展示组件：加载中显示 "—"，否则显示数字。
function StatCard({ label, value, loading }: StatCardProps) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{loading ? '—' : value}</strong>
    </div>
  )
}

export function HomePage() {
  // 同一个 useTodos Hook 在多个页面复用，数据来自共享缓存。
  // data 默认给空数组，避免第一帧访问 undefined。
  const { data: todos = [], isLoading, isError, error } = useTodos()
  const failing = useSimulateFailure()

  // 派生状态：不额外存 useState，而是从 todos 现算，避免数据不同步。
  const completed = todos.filter((todo) => todo.completed).length
  const active = todos.length - completed

  return (
    <div className="page">
      <section className="hero">
        <p className="eyebrow">现代前端项目示例</p>
        <h1>把待办清单，放进一套真正的项目结构里。</h1>
        <p className="hero-desc">
          多页面路由、统一数据层、MSW 虚拟接口与乐观更新，全部开箱即用。
        </p>
        <div className="hero-actions">
          {/* Link 由 React Router 提供，实现无刷新页面跳转。 */}
          <Link className="btn primary" to="/todos">管理任务</Link>
          <Link className="btn ghost" to="/settings">网络设置</Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="任务统计">
        <StatCard label="全部任务" value={todos.length} loading={isLoading} />
        <StatCard label="待完成" value={active} loading={isLoading} />
        <StatCard label="已完成" value={completed} loading={isLoading} />
      </section>

      {/* TanStack Query 把错误也放进状态里，不需要自己写 try/catch。 */}
      {isError && <div className="notice error">数据加载失败：{error.message}</div>}

      <section className="panel">
        <h2>请求状态</h2>
        <p>
          当前虚拟网络：
          {failing ? '异常模拟已开启，/api 请求会返回 503。' : '正常，所有 /api 请求由 MSW 在浏览器端拦截。'}
        </p>
        <p className="muted">任务数据保存在 localStorage，刷新页面不会丢失。</p>
      </section>
    </div>
  )
}
