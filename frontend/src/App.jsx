import { useCallback, useState } from 'react'
import Login from './Login'
import Welcome from './Welcome'
import Home from './Home'
import Calculator from './Calculator'

const TOKEN_KEY = 'auth_token'

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function storeToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // storage can be blocked (private mode); the app still works until refresh
  }
}

function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // nothing to do
  }
}

function App() {
  const [token, setToken] = useState(readStoredToken)
  const [screen, setScreen] = useState(() =>
    readStoredToken() ? 'home' : 'login'
  )
  const [record, setRecord] = useState(null)

  const handleLogin = useCallback((newToken) => {
    storeToken(newToken)
    setToken(newToken)
    setScreen('welcome')
  }, [])

  const handleWelcomeDone = useCallback(() => setScreen('home'), [])

  const handleLogout = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setRecord(null)
    setScreen('login')
  }, [])

  const handleAddDetails = useCallback((currentRecord) => {
    setRecord(currentRecord)
    setScreen('calculator')
  }, [])

  const handleBackHome = useCallback(() => setScreen('home'), [])

  if (screen === 'login') {
    return <Login onLogin={handleLogin} />
  }

  if (screen === 'welcome') {
    return <Welcome onDone={handleWelcomeDone} />
  }

  if (screen === 'calculator') {
    return <Calculator token={token} existing={record} onBack={handleBackHome} />
  }

  return (
    <Home
      token={token}
      onAddDetails={handleAddDetails}
      onLogout={handleLogout}
    />
  )
}

export default App