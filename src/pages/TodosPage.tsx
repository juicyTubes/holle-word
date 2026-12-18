import { useState, type FormEvent } from 'react'
import { FilterTabs } from '../components/FilterTabs'
import { TodoItem } from '../components/TodoItem'
import { useCreateTodo, useDeleteTodo, useTodos, useToggleTodo } from '../hooks/useTodos'
import type { TodoFilter } from '../types'

export function TodosPage() {
  // 本地 UI 状态：只影响当前页面，不需要发给服务器。
  const [filter, setFilter] = useState<TodoFilter>('all')
  const [title, setTitle] = useState('')

  // 服务端状态：统一交给 TanStack Query 管理。
  const todosQuery = useTodos()
  const create = useCreateTodo()
  const toggle = useToggleTodo()
  const remove = useDeleteTodo()

  const todos = todosQuery.data ?? []

  // 筛选在前端完成。如果任务很多，也可以改成请求后端接口。
  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  // 只要有请求在进行（含后台重新校验），就暂时禁用操作。
  // 这样能避免用户点到“乐观新增”里还没有真实 id 的临时任务。
  const busy = todosQuery.isFetching || create.isPending || toggle.isPending || remove.isPending

  // 按优先级展示错误：查询错误 > 新增错误 > 切换错误 > 删除错误。
  const requestError = todosQuery.error ?? create.error ?? toggle.error ?? remove.error

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // 阻止表单默认提交导致的整页刷新。
    const trimmed = title.trim()
    if (!trimmed) return

    // mutate 只负责“触发请求”；加载、成功、失败状态都在 create 对象里。
    create.mutate(trimmed, {
      onSuccess: () => setTitle(''), // 成功后才清空输入框。
    })
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>待办任务</h1>
          <p className="muted">添加、完成或删除任务，所有操作都会经过虚拟接口。</p>
        </div>
        <span className="count-badge">{todos.length} 项</span>
      </div>

      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          maxLength={80}
          placeholder="输入一个新任务…"
          disabled={todosQuery.isLoading || busy}
          onChange={(event) => setTitle(event.target.value)}
          aria-label="新任务内容"
        />
        <button className="btn primary" type="submit" disabled={todosQuery.isLoading || busy}>
          {create.isPending ? '添加中…' : '添加任务'}
        </button>
      </form>

      {requestError && <div className="notice error">请求失败：{requestError.message}</div>}

      {/* 筛选组件是受控组件：value 来自父组件，变化也由父组件处理。 */}
      <FilterTabs value={filter} onChange={setFilter} />

      {todosQuery.isLoading ? (
        <div className="notice">正在从虚拟服务器加载任务…</div>
      ) : visibleTodos.length === 0 ? (
        <div className="notice">当前筛选条件下没有任务。</div>
      ) : (
        <ul className="todo-list">
          {visibleTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              disabled={busy}
              // 把“切换”动作交给 Hook，页面不关心底层是 PATCH 还是别的协议。
              onToggle={(item) => toggle.mutate({ id: item.id, completed: !item.completed })}
              onDelete={(item) => remove.mutate(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
