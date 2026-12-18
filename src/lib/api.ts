import type { LoginRequest, LoginResponse, Todo } from '../types'
import { getSimulateFailure } from './settings'

// API 层：页面不直接写 fetch，而是调用这里的方法。
// 好处是以后要换成真实后端，只改这一层，页面和 Hook 都不用动。
async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)

  // 把“是否模拟网络异常”作为自定义请求头发给 MSW。
  // MSW 的 handler 读取这个头，决定返回正常数据还是 503。
  headers.set('x-simulate-failure', String(getSimulateFailure()))

  // 只要带请求体就声明 JSON 格式，这是 RESTful 接口的常见约定。
  if (init.body) headers.set('Content-Type', 'application/json')

  const response = await fetch(url, { ...init, headers })

  // fetch 遇到 404/500 不会自动抛错，需要自己检查 response.ok。
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: string } | null
    // 把后端的错误信息转成 Error，交给 TanStack Query 统一处理。
    throw new Error(data?.message ?? `请求失败（${response.status}）`)
  }

  // T 由调用方指定，例如 request<Todo[]>()，这样返回数据自带类型。
  return response.json() as Promise<T>
}

export const api = {
  // GET：读取全部任务。
  listTodos: () => request<Todo[]>('/api/todos'),

  // POST：新建任务。
  createTodo: (title: string) =>
    request<Todo>('/api/todos', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),

  // PATCH：只修改任务的完成状态，符合“局部更新”的语义。
  updateTodo: (id: string, completed: boolean) =>
    request<Todo>(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),

  // DELETE：删除指定任务。
  deleteTodo: (id: string) =>
    request<{ id: string }>(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // POST：重置为示例数据，设置页专用。
  resetTodos: () =>
    request<Todo[]>('/api/todos/reset', {
      method: 'POST',
    }),

  // POST：登录。页面只传账号密码，token 由虚拟后端返回。
  login: (credentials: LoginRequest) =>
    request<LoginResponse>('/api/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
}
