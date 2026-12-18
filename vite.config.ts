import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite 是项目的构建工具和开发服务器。
// 这里只做最小配置：启用 React 插件，并固定开发/预览端口，方便教学时记忆地址。
export default defineConfig({
  // 使用相对路径，部署到 GitHub Pages 的子目录时资源也能正确加载。
  // 例如 https://用户名.github.io/仓库名/
  base: './',

  // react() 让 Vite 认识 JSX，并开启开发时的组件热更新。
  plugins: [react()],

  // npm run dev 默认打开 http://localhost:5173
  server: {
    port: 5173,
  },

  // npm run preview 默认打开 http://localhost:4173
  preview: {
    port: 4173,
  },
})
