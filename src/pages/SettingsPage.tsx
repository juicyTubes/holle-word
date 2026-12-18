import { useResetTodos } from '../hooks/useTodos'
import { setSimulateFailure, useSimulateFailure } from '../lib/settings'

export function SettingsPage() {
  // 读取全局开关。这个 Hook 内部用 useSyncExternalStore 订阅变化。
  const failing = useSimulateFailure()

  // 重置数据也是一个 mutation：同样有 isPending / isError / isSuccess 状态。
  const reset = useResetTodos()

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>设置</h1>
          <p className="muted">控制虚拟网络行为与本地数据。</p>
        </div>
      </div>

      <section className="panel">
        <h2>虚拟网络</h2>
        <label className="switch-row">
          <input
            type="checkbox"
            checked={failing}
            // 注意：不直接改 failing，而是调用 setter 更新全局状态。
            onChange={(event) => setSimulateFailure(event.target.checked)}
          />
          <span>
            <strong>模拟网络异常</strong>
            <small>开启后，所有 /api 请求会延迟后返回 503，用于测试错误提示与回滚。</small>
          </span>
        </label>
      </section>

      <section className="panel">
        <h2>本地数据</h2>
        <p className="muted">任务保存在浏览器 localStorage 中，重置会恢复为三条示例数据。</p>
        <button className="btn primary" type="button" disabled={reset.isPending} onClick={() => reset.mutate()}>
          {reset.isPending ? '重置中…' : '重置为示例数据'}
        </button>
        {reset.isError && <div className="notice error">重置失败：{reset.error.message}</div>}
        {reset.isSuccess && <div className="notice success">已重置，前往待办页查看。</div>}
      </section>

      <section className="panel">
        <h2>项目架构</h2>
        {/* 这张清单对应 src 目录的实际分层，学习时按顺序阅读效果最好。 */}
        <ul className="stack-list">
          <li><strong>Vite</strong>：构建工具与开发服务器</li>
          <li><strong>React Router</strong>：多页面路由与布局嵌套</li>
          <li><strong>TanStack Query</strong>：服务端状态、缓存与乐观更新</li>
          <li><strong>MSW</strong>：浏览器端虚拟网络请求拦截</li>
          <li><strong>TypeScript</strong>：端到端类型约束</li>
        </ul>
      </section>
    </div>
  )
}
