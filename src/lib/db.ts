import type { Todo } from '../types'

// 这里把 localStorage 当作“假的数据库”。
// MSW 的 handler 会调用这些函数，所以数据虽然不经过真实服务器，刷新页面也不会丢。
const DB_KEY = 'mini-todo-modern:db:v1'

// 首次打开时写入的示例数据，方便直接观察列表和统计。
function seed(): Todo[] {
  const now = Date.now()
  return [
    { id: 'seed-1', title: '添加一个任务，体验 POST 请求', completed: false, createdAt: now - 3000 },
    { id: 'seed-2', title: '勾选完成状态，体验 PATCH 请求', completed: true, createdAt: now - 2000 },
    { id: 'seed-3', title: '在设置页打开网络异常模拟', completed: false, createdAt: now - 1000 },
  ]
}

// 现代浏览器支持 crypto.randomUUID()；这里保留降级方案以兼容老环境。
export function createId(): string {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID()
  return 'todo-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
}

// localStorage 只能存字符串，所以写入前要 JSON.stringify。
export function writeDb(todos: Todo[]): void {
  localStorage.setItem(DB_KEY, JSON.stringify(todos))
}

// 读取时做两件防御性处理：
// 1. 没有数据就写入示例数据；
// 2. 数据损坏或格式不对时返回空数组，避免整个页面崩溃。
export function readDb(): Todo[] {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) {
      const initial = seed()
      writeDb(initial)
      return initial
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Todo[]) : []
  } catch {
    return []
  }
}

// 重置功能：丢弃当前数据，重新写入示例数据。
export function resetDb(): Todo[] {
  const initial = seed()
  writeDb(initial)
  return initial
}
