import { useSyncExternalStore } from 'react'

// 这是一个“跨组件共享的简单全局状态”示例。
// 需求：设置页切换开关后，顶栏状态、API 请求头都要立刻知道。
const STORAGE_KEY = 'mini-todo-modern:simulate-failure'
const EVENT_NAME = 'simulate-failure-change'

// 从 localStorage 读取当前开关值。
export function getSimulateFailure(): boolean {
  return localStorage.getItem(STORAGE_KEY) === 'true'
}

// 修改状态时做两件事：
// 1. 持久化到 localStorage；
// 2. 派发自定义事件，通知所有使用 useSimulateFailure 的组件重新读取。
export function setSimulateFailure(value: boolean): void {
  localStorage.setItem(STORAGE_KEY, String(value))
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: value }))
}

// subscribe 告诉 React：“当这些事件发生时，请重新读取快照”。
// storage 事件用于处理同一用户在另一个标签页修改设置的情况。
function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT_NAME, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT_NAME, callback)
    window.removeEventListener('storage', callback)
  }
}

// useSyncExternalStore 是 React 官方提供的外部状态订阅 Hook。
// 相比自己写 useState + useEffect，它能避免并发渲染时读到不一致的数据。
// 第三个参数是服务端渲染时的默认值，本项目纯客户端使用，给 false 即可。
export function useSimulateFailure(): boolean {
  return useSyncExternalStore(subscribe, getSimulateFailure, () => false)
}
