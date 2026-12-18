import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLogin } from '../hooks/useLogin'
import type { LoginRequest, LoginResponse } from '../types'

// 演示项目的登录状态保存在 localStorage，刷新页面也能保持。
const USER_KEY = 'mini-todo-modern:user'

function readStoredLogin(): LoginResponse | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as LoginResponse) : null
  } catch {
    return null
  }
}

export function LoginPage() {
  const [form, setForm] = useState<LoginRequest>({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loggedIn, setLoggedIn] = useState<LoginResponse | null>(readStoredLogin)

  const login = useLogin()
  const navigate = useNavigate()

  // 受控输入：把变化交给统一函数处理，避免每个字段都写一遍 setter。
  function updateField(key: keyof LoginRequest, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const credentials = {
      username: form.username.trim(),
      password: form.password,
    }
    if (!credentials.username || !credentials.password) return

    // mutate 触发请求；成功回调里保存登录结果并切换界面。
    login.mutate(credentials, {
      onSuccess: (data) => {
        localStorage.setItem(USER_KEY, JSON.stringify(data))
        setLoggedIn(data)
      },
    })
  }

  function fillDemoAccount() {
    setForm({ username: 'admin', password: '123456' })
  }

  function handleLogout() {
    localStorage.removeItem(USER_KEY)
    setLoggedIn(null)
    setForm({ username: '', password: '' })
  }

  return (
    <div className="page login-page">
      <section className="login-card">
        <div className="login-brand">Mini<span>Todo</span></div>
        <h1>欢迎回来</h1>
        <p className="muted">输入演示账号，体验一次完整的虚拟登录请求。</p>

        {loggedIn ? (
          <div className="login-success">
            <div className="notice success">
              登录成功，欢迎 {loggedIn.user.displayName}（{loggedIn.user.username}）
            </div>
            <p className="muted token-line">Token：{loggedIn.token}</p>
            <div className="login-actions">
              <button className="btn primary" type="button" onClick={() => navigate('/')}>
                进入概览
              </button>
              <button className="btn secondary" type="button" onClick={handleLogout}>
                退出登录
              </button>
            </div>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            <label className="login-field">
              <span>账号</span>
              <input
                type="text"
                value={form.username}
                placeholder="请输入账号"
                autoComplete="username"
                disabled={login.isPending}
                onChange={(event) => updateField('username', event.target.value)}
              />
            </label>

            <label className="login-field">
              <span>密码</span>
              <div className="password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                  disabled={login.isPending}
                  onChange={(event) => updateField('password', event.target.value)}
                />
                <button
                  className="toggle-password"
                  type="button"
                  disabled={login.isPending}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? '隐藏' : '显示'}
                </button>
              </div>
            </label>

            {login.isError && (
              <div className="notice error">登录失败：{login.error.message}</div>
            )}

            <button
              className="btn primary login-submit"
              type="submit"
              disabled={login.isPending || !form.username.trim() || !form.password}
            >
              {login.isPending ? '登录中…' : '登录'}
            </button>

            <button className="demo-fill" type="button" onClick={fillDemoAccount}>
              填入演示账号：admin / 123456
            </button>
          </form>
        )}

        <p className="login-tip">
          <Link to="/">← 返回概览</Link>
        </p>
      </section>
    </div>
  )
}
