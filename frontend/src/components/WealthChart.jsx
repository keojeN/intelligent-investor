import React from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

export default function WealthChart({ projection, years, returnRate }) {
  const data = projection.map((value, i) => ({
    year: `Year ${i + 1}`,
    value,
  }))

  return (
    <div className="wealth-chart">
      <h2>15-Year Wealth Projection</h2>
      <p className="subtitle">At <strong>{returnRate}%</strong> annual return over <strong>{years}</strong> years</p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={v => `₪${(v / 1000).toFixed(0)}k`} />
          <Tooltip formatter={v => [`₪${v.toLocaleString()}`, 'Portfolio Value']} />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            name="Portfolio Value"
            stroke="#3498db"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
