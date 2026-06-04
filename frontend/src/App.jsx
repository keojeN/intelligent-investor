import React, { useState } from 'react'
import InputForm from './components/InputForm.jsx'
import BucketDisplay from './components/BucketDisplay.jsx'
import WealthChart from './components/WealthChart.jsx'
import ProfileManager from './components/ProfileManager.jsx'

export default function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [result, setResult] = useState(null)
  const [grossSalary, setGrossSalary] = useState('')
  const [bankNet, setBankNet] = useState('')
  const [years, setYears] = useState(15)
  const [returnRate, setReturnRate] = useState(7)
  const [error, setError] = useState('')

  async function handleCalculate() {
    setError('')
    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grossSalary: Number(grossSalary),
          bankNet: bankNet ? Number(bankNet) : undefined,
          years,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setResult(data)
    } catch {
      setError('Could not reach the server.')
    }
  }

  function handleProfileLoad(profile) {
    setGrossSalary(String(profile.grossSalary))
    setBankNet(String(profile.bankNet))
    setResult(profile)
  }

  // Recalculate projection client-side when returnRate changes
  const projection = result
    ? result.wealthProjection.map((_, i) =>
        parseFloat((result.activeInvestments * Math.pow(1 + returnRate / 100, i + 1)).toFixed(2))
      )
    : []

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <header className="app-header">
        <h1>Intelligent Investor</h1>
        <button className="mode-toggle" onClick={() => setDarkMode(d => !d)}>
          {darkMode ? '☀ Light' : '☾ Dark'}
        </button>
      </header>

      <main className="app-main">
        <section className="card">
          <InputForm
            grossSalary={grossSalary}
            setGrossSalary={setGrossSalary}
            bankNet={bankNet}
            setBankNet={setBankNet}
            years={years}
            setYears={setYears}
            onCalculate={handleCalculate}
          />
          {error && <p className="error">{error}</p>}
        </section>

        <section className="card">
          <ProfileManager
            grossSalary={grossSalary}
            bankNet={bankNet}
            onLoad={handleProfileLoad}
          />
        </section>

        {result && (
          <>
            <section className="card" data-testid="bucket-display">
              <BucketDisplay result={result} />
            </section>

            <section className="card">
              <label className="slider-label">
                Return rate: <strong>{returnRate}%</strong>
                <input
                  type="range" min="1" max="20" value={returnRate}
                  onChange={e => setReturnRate(Number(e.target.value))}
                  className="slider"
                />
              </label>
              <label className="slider-label">
                Time horizon: <strong>{years} years</strong>
                <input
                  type="range" min="1" max="15" value={years}
                  onChange={e => setYears(Number(e.target.value))}
                  className="slider"
                />
              </label>
              <WealthChart projection={projection.slice(0, years)} years={years} returnRate={returnRate} />
            </section>
          </>
        )}
      </main>
    </div>
  )
}
