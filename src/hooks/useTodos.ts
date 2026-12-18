import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Todo } from '../types'

// queryKey 相当于这份缓存的“身份证”。
// 所有读写任务列表的地方都必须用同一个 key，才能共享同一份缓存。
export const todosQueryKey = ['todos'] as const

// 查询 Hook：组件只管拿数据，加载中 / 错误 / 重试都由 TanStack Query 管理。
export function useTodos() {
  return useQuery({
    queryKey: todosQueryKey,
    queryFn: api.listTodos,
  })
}

// 新增 Hook：演示“乐观更新”。
// 乐观更新 = 先假设请求会成功，立刻改界面；失败后再回滚。
export function useCreateTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    // mutationFn 是真正发请求的地方。
    mutationFn: (title: string) => api.createTodo(title),

    // onMutate 在请求发出之前执行，用来抢先修改缓存。
    onMutate: async (title) => {
      // 先取消正在进行的同 key 查询，避免旧响应覆盖乐观数据。
      await queryClient.cancelQueries({ queryKey: todosQueryKey })

      // 保存旧值，失败时用于回滚。
      const previous = queryClient.getQueryData<Todo[]>(todosQueryKey)

      // 临时任务用 temp- 前缀，等服务端返回真实 id 后会被重新拉取替换。
      const optimistic: Todo = {
        id: `temp-${Date.now()}`,
        title,
        completed: false,
        createdAt: Date.now(),
      }
      queryClient.setQueryData<Todo[]>(todosQueryKey, (old = []) => [optimistic, ...old])

      // 返回值会作为 context 传给 onError。
      return { previous }
    },

    // 请求失败：把缓存恢复成 onMutate 保存的旧值。
    onError: (_error, _title, context) => {
      if (context?.previous) queryClient.setQueryData(todosQueryKey, context.previous)
    },

    // 无论成功或失败，最后都重新拉取一次，确保缓存与服务器一致。
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
}

// 切换完成状态：同样是乐观更新，只是修改的是列表中的某一项。
export function useToggleTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) => api.updateTodo(id, completed),
    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: todosQueryKey })
      const previous = queryClient.getQueryData<Todo[]>(todosQueryKey)

      // map 返回新数组，只替换 id 匹配的那一项。
      queryClient.setQueryData<Todo[]>(todosQueryKey, (old = []) =>
        old.map((item) => (item.id === id ? { ...item, completed } : item)),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(todosQueryKey, context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
}

// 删除任务：乐观地从缓存中移除，失败再恢复。
export function useDeleteTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.deleteTodo(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: todosQueryKey })
      const previous = queryClient.getQueryData<Todo[]>(todosQueryKey)

      // filter 同样返回新数组，不修改原缓存对象。
      queryClient.setQueryData<Todo[]>(todosQueryKey, (old = []) => old.filter((item) => item.id !== id))
      return { previous }
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(todosQueryKey, context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
}

// 重置数据：这里不需要乐观更新，等接口返回后直接写入缓存即可。
export function useResetTodos() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: api.resetTodos,
    onSuccess: (todos) => queryClient.setQueryData(todosQueryKey, todos),
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
}
