import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App } from './App'
import { enableMocking } from './mock/browser'
import './styles.css'

// QueryClient 是 TanStack Query 的“缓存中心”。
// 所有 useQuery / useMutation 都共享这一个实例，因此页面切换时缓存不会丢失。
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 5 秒内认为数据仍是“新鲜”的，不会每次渲染都重新请求。
      staleTime: 5000,
      // 切回浏览器标签页时不自动重新请求，教学演示更可控。
      refetchOnWindowFocus: false,
      // 请求失败时自动重试 1 次。
      retry: 1,
    },
  },
})

// 启动流程：先等 MSW 的 Service Worker 就绪，再挂载 React。
// 这样可以保证页面第一次发出的 /api 请求就已经被虚拟接口拦截。
async function bootstrap() {
  try {
    await enableMocking()
  } catch (error) {
    // 即使 MSW 启动失败，也让页面继续渲染，只是请求不会被拦截。
    console.error('MSW 启动失败，请求将不会被拦截：', error)
  }

  createRoot(document.getElementById('root')!).render(
    // StrictMode 只在开发环境生效，会故意重复执行部分逻辑，帮助发现副作用问题。
    <StrictMode>
      {/* 把缓存中心注入整棵组件树，任何子组件都能使用 useQuery / useMutation。 */}
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  )
}

void bootstrap()
