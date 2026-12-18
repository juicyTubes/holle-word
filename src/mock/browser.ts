import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

// setupWorker 会创建一个 Service Worker 代理。
// 注册成功后，浏览器发出的 fetch 请求会先经过它，再由下面的 handlers 决定如何响应。
export const worker = setupWorker(...handlers)

export async function enableMocking(): Promise<void> {
  await worker.start({
    // quiet: true 让控制台保持干净；想调试请求时可以改成 false。
    quiet: true,

    // 最新版 MSW 把“未匹配的请求”称为 frame，这里选择直接放行。
    // 例如 Vite 的 HMR 请求不会被我们的接口拦截。
    onUnhandledFrame: 'bypass',

    // 这个文件由 `npx msw init public --save` 生成。
    // 它必须放在 public 目录，构建后会被原样复制到 dist。
    serviceWorker: {
      // 用相对地址计算，本地是 /mockServiceWorker.js，
      // 部署到 GitHub Pages 子目录时是 /仓库名/mockServiceWorker.js。
      url: new URL('mockServiceWorker.js', document.baseURI).href,
    },
  })
}
