import { useEffect } from 'react'

function Welcome({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2000)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <div className="welcome" role="status" aria-live="polite">
      <h1 className="welcome-title">¡Bienvenido!</h1>
      <p className="welcome-sub">Nos alegra verte</p>
    </div>
  )
}

export default Welcome