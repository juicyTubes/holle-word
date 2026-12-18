import { Link } from 'react-router-dom'

// 兜底页面：路由表中的 "*" 会匹配所有未定义路径。
export function NotFoundPage() {
  return (
    <div className="page">
      <section className="panel center">
        <p className="eyebrow">404</p>
        <h1>页面不存在</h1>
        <p className="muted">你访问的页面没有找到。</p>
        {/* 用 Link 而不是 a 标签，跳转时不会整页刷新。 */}
        <Link className="btn primary" to="/">返回概览</Link>
      </section>
    </div>
  )
}
