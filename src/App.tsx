import { createHashRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SettingsPage } from './pages/SettingsPage'
import { TodosPage } from './pages/TodosPage'

// 路由表采用“父子嵌套”写法：
// 父级 Layout 提供导航和页脚，子级页面会渲染到 Layout 里的 <Outlet /> 位置。
// 这里用 HashRouter（地址形如 /#/login），这样 GitHub Pages 不需要服务端路由回退。
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      // index: true 表示访问根路径 "/" 时显示 HomePage。
      { index: true, element: <HomePage /> },
      // path 不写开头的 "/"，因为它会拼在父路由下面。
      { path: 'todos', element: <TodosPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'login', element: <LoginPage /> },
      // "*" 是兜底路由：以上都不匹配时显示 404 页面。
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

// RouterProvider 负责监听地址栏变化，并渲染当前匹配的路由。
export function App() {
  return <RouterProvider router={router} />
}
