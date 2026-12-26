import { useState } from 'react'
import { API } from './config'

function readError(data) {
  if (typeof data.detail === 'string') return data.detail
  return 'Please check your details and try again.'
}

async function post(path, body) {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  return { ok: response.ok, data }
}

function Login({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isLogin = mode === 'login'

  function switchMode() {
    setMode(isLogin ? 'register' : 'login')
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!isLogin) {
        const newUser = { name, email, password }
        const trimmedNickname = nickname.trim()
        if (trimmedNickname) {
          newUser.nickname = trimmedNickname
        }

        const created = await post('/register_user', newUser)
        if (!created.ok) {
          setError(readError(created.data))
          return
        }
      }

      const session = await post('/login', { email, password })
      if (!session.ok) {
        setError(readError(session.data))
        return
      }

      onLogin(session.data.access_token)
    } catch {
      setError('Could not reach the server. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="subtitle">
          {isLogin
            ? 'Log in to see your numbers.'
            : 'It takes less than a minute.'}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <label>
                <span>Name</span>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label>
                <span>Nickname (optional)</span>
                <input
                  type="text"
                  autoComplete="nickname"
                  minLength={2}
                  maxLength={50}
                  placeholder="What should we call you?"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </label>
            </>
          )}

          <label>
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
              minLength={isLogin ? 1 : 8}
              maxLength={100}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <button type="button" className="link" onClick={switchMode}>
          {isLogin
            ? "Don't have an account? Sign up"
            : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  )
}

export default Login