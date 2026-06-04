import React from 'react'

const BUCKETS = [
  { key: 'fixedCosts',        label: 'Fixed Costs',         color: '#e74c3c', pct: '55%' },
  { key: 'savingsGoals',      label: 'Savings Goals',       color: '#2ecc71', pct: '10%' },
  { key: 'activeInvestments', label: 'Active Investments',  color: '#3498db', pct: '10%' },
  { key: 'guiltFreeSpending', label: 'Guilt-Free Spending', color: '#f39c12', pct: '27.5%' },
]

export default function BucketDisplay({ result }) {
  return (
    <div className="bucket-display">
      <h2>Spending Buckets</h2>
      <p className="subtitle">Bank Net: <strong>₪{result.bankNet?.toLocaleString()}</strong></p>
      <div className="buckets">
        {BUCKETS.map(({ key, label, color, pct }) => (
          <div key={key} className="bucket-card" style={{ borderLeftColor: color }} data-testid={key}>
            <div className="bucket-label">{label}</div>
            <div className="bucket-pct" style={{ color }}>{pct}</div>
            <div className="bucket-value">₪{result[key]?.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
