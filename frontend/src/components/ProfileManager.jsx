import React, { useState } from 'react'

export default function ProfileManager({ grossSalary, bankNet, onLoad }) {
  const [profileName, setProfileName] = useState('')
  const [message, setMessage]         = useState('')
  const [msgType, setMsgType]         = useState('success')

  async function handleSave() {
    if (!profileName.trim()) { flash('Enter a profile name', 'error'); return }
    if (!grossSalary)        { flash('Enter a salary first', 'error'); return }

    const res = await fetch('/api/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: profileName.trim(), grossSalary: Number(grossSalary), bankNet: bankNet ? Number(bankNet) : undefined }),
    })
    const data = await res.json()
    res.ok ? flash(`Saved "${data.name}"`, 'success') : flash(data.error, 'error')
  }

  async function handleLoad() {
    if (!profileName.trim()) { flash('Enter a profile name to load', 'error'); return }

    const res = await fetch(`/api/profiles/${encodeURIComponent(profileName.trim())}`)
    const data = await res.json()
    if (!res.ok) { flash(data.error, 'error'); return }
    onLoad(data)
    flash(`Loaded "${data.name}"`, 'success')
  }

  function flash(msg, type) {
    setMessage(msg)
    setMsgType(type)
    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div className="profile-manager">
      <h2>Save / Load Profile</h2>
      <div className="profile-row">
        <input
          type="text"
          placeholder="Profile name"
          value={profileName}
          onChange={e => setProfileName(e.target.value)}
          className="profile-input"
        />
        <div className="profile-actions">
          <button className="btn-secondary" onClick={handleSave}>Save</button>
          <button className="btn-secondary" onClick={handleLoad}>Load</button>
        </div>
      </div>
      {message && <p className={`flash ${msgType}`}>{message}</p>}
    </div>
  )
}
