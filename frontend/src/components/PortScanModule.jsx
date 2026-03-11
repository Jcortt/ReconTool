import React, { useState } from 'react'
import AIPanel from './AIPanel.jsx'

export default function PortScanModule({ accepted, onTargetChange }) {
  const [target, setTarget] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [aiData, setAiData] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)

  function handleTargetChange(e) {
    const val = e.target.value
    setTarget(val)
    onTargetChange(val)
    setResults(null)
    setAiData(null)
    setError(null)
  }

  async function handleScan() {
    if (!target.trim()) return
    setLoading(true)
    setError(null)
    setResults(null)
    setAiData(null)

    try {
      const res = await fetch('/api/portscan/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: target.trim() }),
      })
      const data = await res.json()

      if (data.error) {
        setError(data.error + (data.detail ? `\n\nDetail: ${data.detail}` : ''))
        setLoading(false)
        return
      }

      setResults(data.ports || [])
      setLoading(false)

      // AI analysis
      if (data.ports && data.ports.length > 0) {
        setAiLoading(true)
        try {
          const aiRes = await fetch('/api/ai/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ module: 'portscan', target: target.trim(), results: { ports: data.ports } }),
          })
          const aiJson = await aiRes.json()
          setAiData(aiJson)
        } catch (aiErr) {
          setAiData({ error: 'AI analysis request failed: ' + aiErr.message })
        } finally {
          setAiLoading(false)
        }
      }
    } catch (err) {
      setError('Request failed: ' + err.message)
      setLoading(false)
    }
  }

  function stateClass(state) {
    if (state === 'open') return 'state-open'
    if (state === 'filtered') return 'state-filtered'
    return 'state-closed'
  }

  const openPorts = results ? results.filter(p => p.state === 'open') : []
  const otherPorts = results ? results.filter(p => p.state !== 'open') : []

  return (
    <div className="module-container">
      <div className="module-header">
        <div className="module-header-top">
          <h2>🔌 Port Scan</h2>
          <span className="legal-badge legal-badge-danger">⛔ High Risk — Active scanning</span>
        </div>
        <p>Scan the top 100 ports using nmap with service version detection.</p>
      </div>

      <div className="input-row">
        <input
          className="target-input"
          type="text"
          placeholder="Enter domain or IP (e.g. example.com or 192.168.1.1)"
          value={target}
          onChange={handleTargetChange}
          onKeyDown={e => { if (e.key === 'Enter' && accepted && !loading) handleScan() }}
        />
        <button
          className="scan-btn"
          disabled={!accepted || loading || !target.trim()}
          onClick={handleScan}
        >
          {loading ? 'Scanning...' : 'Scan Ports'}
        </button>
      </div>

      <div className="nmap-note">
        Requires nmap installed and in PATH. Install from{' '}
        <a
          href="https://nmap.org/download.html"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#3b82f6' }}
        >
          nmap.org
        </a>
        . On Windows, add nmap to your System PATH after installation.
        Scans top 100 ports with service version detection (-T4 --top-ports 100 -sV).
      </div>

      {!accepted && target.trim() && (
        <div className="error-text" style={{ marginTop: '12px' }}>Please accept the disclaimer to proceed.</div>
      )}

      {error && <div className="error-text" style={{ marginTop: '12px', whiteSpace: 'pre-wrap' }}>{error}</div>}

      {loading && (
        <div className="loading-row" style={{ marginTop: '16px' }}>
          <div className="spinner" />
          <span>Running nmap scan... This may take 30–60 seconds.</span>
        </div>
      )}

      {results && !loading && (
        <>
          {results.length === 0 && (
            <div className="card" style={{ marginTop: '16px' }}>
              <div className="empty-state">No ports found for {target}</div>
            </div>
          )}

          {openPorts.length > 0 && (
            <div className="card" style={{ marginTop: '16px' }}>
              <div className="card-title">
                Open Ports
                <span style={{ color: '#34d399', fontSize: '13px', fontWeight: '400', marginLeft: '8px' }}>
                  ({openPorts.length} open)
                </span>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Port</th>
                    <th>State</th>
                    <th>Service</th>
                    <th>Product / Version</th>
                  </tr>
                </thead>
                <tbody>
                  {openPorts.map((port, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: '600' }}>{port.port}</td>
                      <td className={stateClass(port.state)}>{port.state.toUpperCase()}</td>
                      <td>{port.service || '—'}</td>
                      <td>
                        {[port.product, port.version].filter(Boolean).join(' ') || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {otherPorts.length > 0 && (
            <div className="card">
              <div className="card-title">Other Ports (Closed / Filtered)</div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Port</th>
                    <th>State</th>
                    <th>Service</th>
                    <th>Product / Version</th>
                  </tr>
                </thead>
                <tbody>
                  {otherPorts.map((port, i) => (
                    <tr key={i}>
                      <td>{port.port}</td>
                      <td className={stateClass(port.state)}>{port.state.toUpperCase()}</td>
                      <td>{port.service || '—'}</td>
                      <td>
                        {[port.product, port.version].filter(Boolean).join(' ') || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {(aiLoading || aiData) && (
        <AIPanel data={aiData} loading={aiLoading} />
      )}
    </div>
  )
}
