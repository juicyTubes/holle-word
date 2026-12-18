import { http, HttpResponse, delay } from 'msw'
import { createId, readDb, resetDb, writeDb } from '../lib/db'
import type { LoginRequest, LoginResponse, Todo } from '../types'

// 所有接口的“公共前置逻辑”：
// 1. 随机等待 300~800ms，模拟真实网络延迟；
// 2. 如果请求头 x-simulate-failure 为 true，返回 503。
// 返回 null 表示检查通过，handler 可以继续处理业务逻辑。
async function networkGuard(request: Request): Promise<Response | null> {
  await delay(300 + Math.random() * 500)

  if (request.headers.get('x-simulate-failure') === 'true') {
    return HttpResponse.json({ message: '虚拟网络异常：请求未能到达服务器' }, { status: 503 })
  }

  return null
}

// handlers 就是“虚拟后端”的路由表。
// 语法 http.get/post/patch/delete 对应 HTTP 方法，路径写法和 Express 风格类似。
export const handlers = [
  // POST /api/login：教学用登录接口。
  // 演示账号 admin / 123456；密码错误返回 401，参数缺失返回 400。
  http.post('/api/login', async ({ request }) => {
    const failed = await networkGuard(request)
    if (failed) return failed

    const body = (await request.json()) as Partial<LoginRequest>
    const username = body.username?.trim()
    const password = body.password

    if (!username || !password) {
      return HttpResponse.json({ message: '请输入账号和密码' }, { status: 400 })
    }
    if (username !== 'admin' || password !== '123456') {
      return HttpResponse.json({ message: '账号或密码错误' }, { status: 401 })
    }

    const response: LoginResponse = {
      token: `mock-token-${Date.now()}`,
      user: { username, displayName: '管理员' },
    }
    return HttpResponse.json(response)
  }),

  // GET /api/todos：查询全部任务，成功返回 200。
  http.get('/api/todos', async ({ request }) => {
    const failed = await networkGuard(request)
    if (failed) return failed
    return HttpResponse.json(readDb())
  }),

  // POST /api/todos：新建任务。
  // 注意校验逻辑放在“服务端”，前端校验只是体验优化，不能替代后端校验。
  http.post('/api/todos', async ({ request }) => {
    const failed = await networkGuard(request)
    if (failed) return failed

    const body = (await request.json()) as { title?: string }
    const title = body.title?.trim()
    if (!title) {
      // 400 表示客户端传参有误。
      return HttpResponse.json({ message: '任务内容不能为空' }, { status: 400 })
    }

    const todo: Todo = {
      id: createId(),
      title,
      completed: false,
      createdAt: Date.now(),
    }
    writeDb([todo, ...readDb()])
    // 201 表示资源创建成功。
    return HttpResponse.json(todo, { status: 201 })
  }),

  // POST /api/todos/reset：设置页的“重置示例数据”。
  http.post('/api/todos/reset', async ({ request }) => {
    const failed = await networkGuard(request)
    if (failed) return failed
    return HttpResponse.json(resetDb())
  }),

  // PATCH /api/todos/:id：只更新一个字段 completed。
  // ":id" 是路径参数，可以从 params.id 读取。
  http.patch('/api/todos/:id', async ({ request, params }) => {
    const failed = await networkGuard(request)
    if (failed) return failed

    const id = String(params.id)
    const body = (await request.json()) as { completed?: boolean }
    const db = readDb()
    const index = db.findIndex((item) => item.id === id)

    if (index === -1) {
      // 404 表示资源不存在。
      return HttpResponse.json({ message: '任务不存在，可能已被删除' }, { status: 404 })
    }
    if (typeof body.completed !== 'boolean') {
      return HttpResponse.json({ message: 'completed 必须是布尔值' }, { status: 400 })
    }

    // 用展开运算符创建新对象和新数组，保持“不可变更新”的习惯。
    const updated: Todo = { ...db[index], completed: body.completed }
    const next = [...db]
    next[index] = updated
    writeDb(next)
    return HttpResponse.json(updated)
  }),

  // DELETE /api/todos/:id：删除任务。
  http.delete('/api/todos/:id', async ({ request, params }) => {
    const failed = await networkGuard(request)
    if (failed) return failed

    const id = String(params.id)
    const db = readDb()
    if (!db.some((item) => item.id === id)) {
      return HttpResponse.json({ message: '任务不存在，可能已被删除' }, { status: 404 })
    }

    writeDb(db.filter((item) => item.id !== id))
    return HttpResponse.json({ id })
  }),
]
