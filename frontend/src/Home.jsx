import { useEffect, useState } from 'react'

const API = 'http://127.0.0.1:8000'

const QUOTES = [
  "I have spent all my life resisting the desire to end it.",
  "Above all, don't lie to yourself.",
  'Rest is part of the plan, not a break from it.',
  'I usually solve problems by letting them devour me.',
  "The mystery of human existence lies not in just staying alive, but in finding something to live for.",
  "It is often safer to be in chains than to be free."
]

const ATTENTION_CATEGORIES = ['underweight', 'overweight']

function Home({ token, onAddDetails, onLogout }) {
  const [user, setUser] = useState(null)
  const [record, setRecord] = useState(null)
  const [error, setError] = useState('')
  const [quoteIndex, setQuoteIndex] = useState(() =>
    Math.floor(Math.random() * QUOTES.length)
  )

  useEffect(() => {
    let cancelled = false

    async function load() {
      const headers = { Authorization: `Bearer ${token}` }

      try {
        const [meResponse, recordResponse] = await Promise.all([
          fetch(`${API}/me`, { headers }),
          fetch(`${API}/health_records`, { headers }),
        ])

        if (meResponse.status === 401 || recordResponse.status === 401) {
          onLogout()
          return
        }

        if (!meResponse.ok) {
          if (!cancelled) setError('Could not load your profile.')
          return
        }

        const me = await meResponse.json()
        let saved = null

        if (recordResponse.ok) {
          saved = await recordResponse.json()
        } else if (recordResponse.status !== 404) {
          if (!cancelled) setError('Could not load your results.')
        }

        if (!cancelled) {
          setUser(me)
          setRecord(saved)
        }
      } catch {
        if (!cancelled) {
          setError('Could not reach the server. Is the backend running?')
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [token, onLogout])

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((current) => (current + 1) % QUOTES.length)
    }, 8000)

    return () => clearInterval(timer)
  }, [])

  const displayName = user ? user.nickname || user.name : ''
  const category = record ? String(record.category).toLowerCase() : ''
  const needsAttention = ATTENTION_CATEGORIES.includes(category)

  let subtitle = 'Getting your profile ready.'
  if (user) {
    subtitle = record
      ? "Here's where you stand today."
      : 'Add your details once to get your BMI and daily calorie target.'
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h1>{user ? `Hola, ${displayName}` : 'Loading…'}</h1>
        <p className="subtitle">{subtitle}</p>

        {error && <p className="error">{error}</p>}

        {record && (
          <section className="results">
            <div className="stat highlight">
              <span className="stat-label">Daily calories</span>
              <span className="stat-value">{record.calories}</span>
              <span className="stat-note">kcal per day</span>
            </div>

            <div
              className={`stat bmi-card ${category}${needsAttention ? ' attention' : ''}`}
            >
              <span className="stat-label">BMI</span>
              <span className="stat-value">{record.bmi}</span>
              <span className="badge">
                <span className="dot" />
                {record.category}
              </span>
            </div>

            <div className="stat">
              <span className="stat-label">BMR</span>
              <span className="stat-value">{record.bmr}</span>
              <span className="stat-note">kcal at rest</span>
            </div>
          </section>
        )}

        {user && (
          <dl className="profile">
            <div className="profile-row">
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            {user.nickname && (
              <div className="profile-row">
                <dt>Nickname</dt>
                <dd>{user.nickname}</dd>
              </div>
            )}
            <div className="profile-row">
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
          </dl>
        )}

        <blockquote className="quote" key={quoteIndex}>
          <p>“{QUOTES[quoteIndex]}”</p>
        </blockquote>

        {user && (
          <button
            type="button"
            className="primary"
            onClick={() => onAddDetails(record)}
          >
            {record ? 'Update your details' : 'Add your details'}
          </button>
        )}

        <button type="button" className="link" onClick={onLogout}>
          Log out
        </button>
      </div>
    </div>
  )
}

export default Home