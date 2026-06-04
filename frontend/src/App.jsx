import React, { useState } from 'react'
import InputForm     from './components/InputForm.jsx'
import BucketDisplay from './components/BucketDisplay.jsx'
import WealthChart   from './components/WealthChart.jsx'
import ProfileManager from './components/ProfileManager.jsx'
import HealthStatus  from './components/HealthStatus.jsx'
import Logo          from './components/Logo.jsx'

export default function App() {
  const [darkMode,    setDarkMode]    = useState(false)
  const [result,      setResult]      = useState(null)
  const [grossSalary, setGrossSalary] = useState('')
  const [bankNet,     setBankNet]     = useState('')
  const [years,       setYears]       = useState(15)
  const [returnRate,  setReturnRate]  = useState(7)
  const [error,       setError]       = useState('')
  const [loading,     setLoading]     = useState(false)

  async function handleCalculate() {
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/calculate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          grossSalary: Number(grossSalary),
          bankNet:     bankNet ? Number(bankNet) : undefined,
          years,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setResult(data)
    } catch {
      setError('Could not reach the server.')
    } finally {
      setLoading(false)
    }
  }

  function handleProfileLoad(profile) {
    setGrossSalary(String(profile.grossSalary))
    setBankNet(String(profile.bankNet))
    setResult(profile)
  }

  const projection = result
    ? Array.from({ length: years }, (_, i) =>
        parseFloat((result.activeInvestments * Math.pow(1 + returnRate / 100, i + 1)).toFixed(2))
      )
    : []

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <header className="app-header">
        <div className="app-header__left">
          <Logo size={38} />
          <div className="app-brand">
            <h1>Intelligent Investor</h1>
            <span className="app-tagline">Smart money, smarter future</span>
          </div>
        </div>
        <div className="app-header__right">
          <HealthStatus />
          <button className="mode-toggle" onClick={() => setDarkMode(d => !d)}>
            {darkMode ? '☀ Light' : '☾ Dark'}
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="grid-left">
          <section className="card">
            <InputForm
              grossSalary={grossSalary}
              setGrossSalary={setGrossSalary}
              bankNet={bankNet}
              setBankNet={setBankNet}
              years={years}
              setYears={setYears}
              onCalculate={handleCalculate}
              loading={loading}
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
        </div>

        <div className="grid-right">
          {result ? (
            <>
              <section className="card" data-testid="bucket-display">
                <BucketDisplay result={result} />
              </section>

              <section className="card">
                <h2>Wealth Projection</h2>
                <div className="slider-group">
                  <label className="slider-label">
                    <span>Return rate</span>
                    <input
                      type="range" min="1" max="20" value={returnRate}
                      onChange={e => setReturnRate(Number(e.target.value))}
                      className="slider"
                    />
                    <strong className="slider-value">{returnRate}%</strong>
                  </label>
                  <label className="slider-label">
                    <span>Time horizon</span>
                    <input
                      type="range" min="1" max="15" value={years}
                      onChange={e => setYears(Number(e.target.value))}
                      className="slider"
                    />
                    <strong className="slider-value">{years} yrs</strong>
                  </label>
                </div>
                <WealthChart projection={projection.slice(0, years)} years={years} returnRate={returnRate} />
              </section>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-state__graphic">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <circle cx="40" cy="40" r="40" fill="var(--primary)" fillOpacity="0.08"/>
                  <polyline points="16,60 28,42 38,50 52,28 64,34"
                    stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="64" cy="34" r="4" fill="var(--primary)"/>
                  <polyline points="58,26 64,32 70,26"
                    stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Ready to plan?</h3>
              <p>Enter your gross salary on the left and click <strong>Calculate</strong> to see your personalised spending plan and wealth projection.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <span>Intelligent Investor © {new Date().getFullYear()}</span>
      </footer>
    </div>
  )
}
