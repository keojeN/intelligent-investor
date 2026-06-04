import React from 'react'

export default function InputForm({
  grossSalary, setGrossSalary,
  bankNet, setBankNet,
  years, setYears,
  onCalculate, loading,
}) {
  function handleGrossChange(e) {
    const val = e.target.value
    setGrossSalary(val)
    setBankNet(val ? parseFloat((Number(val) * 0.68).toFixed(2)).toString() : '')
  }

  return (
    <div className="input-form">
      <h2>Your Finances</h2>

      <div className="field">
        <label htmlFor="grossSalary">Gross Salary (₪)</label>
        <input
          id="grossSalary"
          type="number"
          placeholder="e.g. 15000"
          value={grossSalary}
          onChange={handleGrossChange}
          min="0"
        />
      </div>

      <div className="field">
        <label htmlFor="bankNet">
          Bank Net (₪) <span className="hint">auto-filled · editable</span>
        </label>
        <input
          id="bankNet"
          type="number"
          placeholder="e.g. 10200"
          value={bankNet}
          onChange={e => setBankNet(e.target.value)}
          min="0"
        />
      </div>

      <div className="field">
        <label htmlFor="years">Investment Years</label>
        <input
          id="years"
          type="number"
          value={years}
          onChange={e => setYears(Number(e.target.value))}
          min="1" max="15"
        />
      </div>

      <button className="btn-primary" onClick={onCalculate} disabled={loading}>
        {loading ? 'Calculating…' : 'Calculate'}
      </button>
    </div>
  )
}
