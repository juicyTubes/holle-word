// 全局共享的数据类型。
// 把类型集中定义在一个文件里，API 层、Hook 层、页面层都能引用同一份“契约”。

export interface Todo {
  // 唯一标识。真实后端通常由数据库生成，这里由 MSW 生成。
  id: string
  // 任务标题。
  title: string
  // 是否完成。
  completed: boolean
  // 创建时间，使用毫秒时间戳。
  createdAt: number
}

// 用联合类型限制筛选值只能是这三种，避免写出拼错的字符串。
export type TodoFilter = 'all' | 'active' | 'completed'

// 登录请求体：前端提交给虚拟接口的数据结构。
export interface LoginRequest {
  username: string
  password: string
}

// 登录成功后返回的用户信息。
export interface LoginUser {
  username: string
  displayName: string
}

// 登录响应：真实项目里 token 通常来自后端，这里由 MSW 生成。
export interface LoginResponse {
  token: string
  user: LoginUser
}
