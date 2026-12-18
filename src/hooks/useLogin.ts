import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { LoginRequest, LoginResponse } from '../types'

// 登录也是一个 mutation：它会向“服务器”发送数据，并可能失败。
// 这里只负责发请求和暴露状态（isPending / isError / isSuccess），
// 具体提示和跳转交给 LoginPage 处理。
export function useLogin() {
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: (credentials) => api.login(credentials),
  })
}
