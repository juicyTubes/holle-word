import type { Todo } from '../types'

// 列表项组件保持“哑组件”：自己不请求接口，只通过回调把用户操作交给父组件。
// 这种拆分让页面负责逻辑、组件负责展示，后期更容易复用和测试。
interface TodoItemProps {
  todo: Todo
  // 请求进行中时禁用交互，避免用户操作到临时 id。
  disabled?: boolean
  onToggle: (todo: Todo) => void
  onDelete: (todo: Todo) => void
}

export function TodoItem({ todo, disabled = false, onToggle, onDelete }: TodoItemProps) {
  return (
    // 用模板字符串拼接状态类名，样式集中在 styles.css 中管理。
    <li className={`todo-item${todo.completed ? ' is-done' : ''}${disabled ? ' is-busy' : ''}`}>
      <label className="todo-label">
        <input
          type="checkbox"
          // checked + onChange 是 React 中受控复选框的标准写法。
          checked={todo.completed}
          disabled={disabled}
          onChange={() => onToggle(todo)}
          // aria-label 让屏幕阅读器也能读出这个复选框对应哪条任务。
          aria-label={`切换任务完成状态：${todo.title}`}
        />
        <span className="todo-title">{todo.title}</span>
      </label>
      <button
        type="button"
        className="delete-btn"
        disabled={disabled}
        onClick={() => onDelete(todo)}
        aria-label={`删除任务：${todo.title}`}
      >
        删除
      </button>
    </li>
  )
}
