import { useCallback, useState } from 'react'
import Login from './Login'
import Welcome from './Welcome'

function App() {
  const [token, setToken] = useState(null)
  const [screen, setScreen] = useState('login')

  function handleLogin(newToken) {
    setToken(newToken)
    setScreen('welcome')
  }

  const handleWelcomeDone = useCallback(() => setScreen('home'), [])

  function handleLogout() {
    setToken(null)
    setScreen('login')
  }

  if (screen === 'login') {
    return <Login onLogin={handleLogin} />
  }

  if (screen === 'welcome') {
    return <Welcome onDone={handleWelcomeDone} />
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h1>You're in</h1>
        <p className="subtitle">
          Logged in{token ? ' with a valid token' : ''}. The real home page comes next.
        </p>
        <button type="button" className="link" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </div>
  )
}

export default App