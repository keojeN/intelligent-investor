import React, { useState, useEffect } from 'react'

export default function HealthStatus() {
  const [status, setStatus]   = useState(null)
  const [uptime, setUptime]   = useState(null)

  useEffect(() => {
    async function check() {
      try {
        const res  = await fetch('/health')
        const data = await res.json()
        setStatus(data.status === 'ok' ? 'ok' : 'error')
        setUptime(data.uptime ?? null)
      } catch {
        setStatus('error')
        setUptime(null)
      }
    }
    check()
    const id = setInterval(check, 30000)
    return () => clearInterval(id)
  }, [])

  const label = status === null ? 'Checking…' : status === 'ok' ? 'Backend Online' : 'Backend Offline'

  return (
    <div className="health-status">
      <span className={`health-dot health-dot--${status ?? 'loading'}`} />
      <span className="health-label">{label}</span>
      {status === 'ok' && uptime && (
        <span className="health-uptime">up {uptime}</span>
      )}
    </div>
  )
}
