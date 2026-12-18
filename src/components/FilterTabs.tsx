import type { TodoFilter } from '../types'

// 筛选选项是纯展示配置。
// 用 TodoFilter 类型约束 value，新增选项时如果写错字符串会立刻报错。
const options: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '待完成' },
  { value: 'completed', label: '已完成' },
]

interface FilterTabsProps {
  // 当前选中的值由父组件传入，这叫“受控组件”。
  value: TodoFilter
  // 子组件不自己改状态，而是通知父组件去改。
  onChange: (value: TodoFilter) => void
}

export function FilterTabs({ value, onChange }: FilterTabsProps) {
  return (
    <div className="filters" role="group" aria-label="任务筛选">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          // 根据 value 是否相等决定高亮样式。
          className={option.value === value ? 'filter active' : 'filter'}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
