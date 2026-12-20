import { useCallback, useState } from 'react'
import Login from './Login'
import Welcome from './Welcome'
import Home from './Home'
import Calculator from './Calculator'

function App() {
  const [token, setToken] = useState(null)
  const [screen, setScreen] = useState('login')

  const handleLogin = useCallback((newToken) => {
    setToken(newToken)
    setScreen('welcome')
  }, [])

  const handleWelcomeDone = useCallback(() => setScreen('home'), [])

  const handleLogout = useCallback(() => {
    setToken(null)
    setScreen('login')
  }, [])

  const handleAddDetails = useCallback(() => setScreen('calculator'), [])

  const handleBackHome = useCallback(() => setScreen('home'), [])

  if (screen === 'login') {
    return <Login onLogin={handleLogin} />
  }

  if (screen === 'welcome') {
    return <Welcome onDone={handleWelcomeDone} />
  }

  if (screen === 'calculator') {
    return <Calculator token={token} onBack={handleBackHome} />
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