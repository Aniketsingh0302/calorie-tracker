import { useState } from 'react'
import OptionGroup from './OptionGroup'

const API = 'http://127.0.0.1:8000'

const SEX_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
]

const GOAL_OPTIONS = [
  { value: 'CUT', label: 'Lose weight' },
  { value: 'MAINTAIN', label: 'Maintain' },
  { value: 'BULK', label: 'Gain muscle' },
]

const ACTIVITY_OPTIONS = [
  { value: 'No Activity', label: 'No activity', hint: 'Desk job, little movement' },
  { value: 'Light Activity', label: 'Light activity', hint: 'Walks, light workouts' },
  { value: '2-3 days workout', label: 'Moderate', hint: '2-3 workouts a week' },
  { value: 'Proper Workout(4-6 days)', label: 'Very active', hint: '4-6 workouts a week' },
]

function Calculator({ token, existing, onBack }) {
  const [weight, setWeight] = useState(() =>
    existing ? String(existing.weight_kg) : ''
  )
  const [height, setHeight] = useState(() =>
    existing ? String(Math.round(existing.height_m * 1000) / 10) : ''
  )
  const [age, setAge] = useState(() => (existing ? String(existing.age) : ''))
  const [sex, setSex] = useState(existing ? existing.sex : 'MALE')
  const [goal, setGoal] = useState(existing ? existing.goal : 'MAINTAIN')
  const [activity, setActivity] = useState(
    existing ? existing.activity : 'No Activity'
  )
  const [isUpdate, setIsUpdate] = useState(Boolean(existing))
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    const payload = {
      weight: Number(weight),
      height: Number(height) / 100,
      age: Number(age),
      sex,
      goal,
      activity,
    }

    const url = isUpdate
      ? `${API}/update_health_records`
      : `${API}/calculate_calories`

    try {
      const response = await fetch(url, {
        method: isUpdate ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.status === 401) {
        setError('Your session has expired. Tap Back to log in again.')
        return
      }

      if (response.status === 404) {
        setError('No saved details found. Go back and add your details first.')
        return
      }

      if (response.status === 409) {
        setError('You already added your details. Go back and choose Update.')
        return
      }

      if (!response.ok) {
        setError('Please check your inputs and try again.')
        return
      }

      setResult(await response.json())
      setIsUpdate(true)
    } catch {
      setError('Could not reach the server. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const submitLabel = isUpdate ? 'Update' : 'Calculate'

  return (
    <div className="app">
      <main className="card">
        <h1>{existing ? 'Update your details' : 'Your details'}</h1>
        <p className="subtitle">
          {existing
            ? 'Change anything that is different and we will recalculate.'
            : 'Get your BMI and daily calorie target.'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="row">
            <label>
              <span>Weight (kg)</span>
              <input type="number" inputMode="decimal" step="any" required value={weight}
                onChange={(e) => setWeight(e.target.value)} />
            </label>
            <label>
              <span>Height (cm)</span>
              <input type="number" inputMode="decimal" step="any" required value={height}
                onChange={(e) => setHeight(e.target.value)} />
            </label>
          </div>

          <label>
            <span>Age</span>
            <input type="number" inputMode="numeric" required value={age}
              onChange={(e) => setAge(e.target.value)} />
          </label>

          <OptionGroup label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />
          <OptionGroup label="Goal" options={GOAL_OPTIONS} value={goal} onChange={setGoal} />
          <OptionGroup label="Activity level" options={ACTIVITY_OPTIONS}
            value={activity} onChange={setActivity} layout="stack" />

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait…' : submitLabel}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {result && (
          <section className="results">
            <div className="stat highlight">
              <span className="stat-label">Daily calories</span>
              <span className="stat-value">{result.calories}</span>
              <span className="stat-note">kcal per day</span>
            </div>

            <div className={`stat bmi-card ${String(result.category).toLowerCase()}`}>
              <span className="stat-label">BMI</span>
              <span className="stat-value">{result.bmi}</span>
              <span className="badge">
                <span className="dot" />
                {result.category}
              </span>
            </div>

            <div className="stat">
              <span className="stat-label">BMR</span>
              <span className="stat-value">{result.bmr}</span>
              <span className="stat-note">kcal at rest</span>
            </div>
          </section>
        )}

        <button type="button" className="link" onClick={onBack}>
          Back to home
        </button>
      </main>
    </div>
  )
}

export default Calculator