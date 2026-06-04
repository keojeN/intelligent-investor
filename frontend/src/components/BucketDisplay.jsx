import React from 'react'

const BUCKETS = [
  { key: 'fixedCosts',        label: 'Fixed Costs',         color: '#ef4444', pct: '55%',   icon: '🏠' },
  { key: 'savingsGoals',      label: 'Savings Goals',       color: '#10b981', pct: '10%',   icon: '🏦' },
  { key: 'activeInvestments', label: 'Investments',         color: '#6366f1', pct: '10%',   icon: '📈' },
  { key: 'guiltFreeSpending', label: 'Guilt-Free Spending', color: '#f59e0b', pct: '27.5%', icon: '🎯' },
]

export default function BucketDisplay({ result }) {
  return (
    <div className="bucket-display">
      <h2>Spending Buckets</h2>
      <p className="subtitle">Based on bank net: <strong>₪{result.bankNet?.toLocaleString()}</strong></p>
      <div className="buckets">
        {BUCKETS.map(({ key, label, color, pct, icon }) => (
          <div key={key} className="bucket-card" style={{ borderLeftColor: color, color }} data-testid={key}>
            <div className="bucket-icon">{icon}</div>
            <div className="bucket-label">{label}</div>
            <div className="bucket-pct" style={{ color }}>{pct}</div>
            <div className="bucket-value" style={{ color: 'var(--text)' }}>₪{result[key]?.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
