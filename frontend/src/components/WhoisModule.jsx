import React, { useState } from 'react'
import AIPanel from './AIPanel.jsx'

export default function WhoisModule({ accepted, onTargetChange }) {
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
      const res = await fetch('/api/whois/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: target.trim() }),
      })
      const data = await res.json()

      if (data.error) {
        setError(data.error)
        setLoading(false)
        return
      }

      setResults(data)
      setLoading(false)

      // AI analysis
      setAiLoading(true)
      try {
        const aiRes = await fetch('/api/ai/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ module: 'whois', target: target.trim(), results: data }),
        })
        const aiJson = await aiRes.json()
        setAiData(aiJson)
      } catch (aiErr) {
        setAiData({ error: 'AI analysis request failed: ' + aiErr.message })
      } finally {
        setAiLoading(false)
      }
    } catch (err) {
      setError('Request failed: ' + err.message)
      setLoading(false)
    }
  }

  function renderNameServers(ns) {
    if (!ns || ns.length === 0) return '—'
    return ns.join(', ')
  }

  function renderStatus(status) {
    if (!status || status.length === 0) return '—'
    if (typeof status === 'string') return status
    return status.slice(0, 3).join(', ') + (status.length > 3 ? ` (+${status.length - 3} more)` : '')
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div className="module-header-top">
          <h2>🔍 WHOIS Lookup</h2>
          <span className="legal-badge legal-badge-safe">✓ Safe — Passive lookup</span>
        </div>
        <p>Query domain registration information including registrar, dates, and name servers.</p>
      </div>

      <div className="input-row">
        <input
          className="target-input"
          type="text"
          placeholder="Enter domain (e.g. example.com)"
          value={target}
          onChange={handleTargetChange}
          onKeyDown={e => { if (e.key === 'Enter' && accepted && !loading) handleScan() }}
        />
        <button
          className="scan-btn"
          disabled={!accepted || loading || !target.trim()}
          onClick={handleScan}
        >
          {loading ? 'Looking up...' : 'Lookup'}
        </button>
      </div>

      {!accepted && target.trim() && (
        <div className="error-text">Please accept the disclaimer to proceed.</div>
      )}

      {error && <div className="error-text">{error}</div>}

      {loading && (
        <div className="loading-row">
          <div className="spinner" />
          <span>Querying WHOIS database...</span>
        </div>
      )}

      {results && !loading && (
        <div className="card">
          <div className="card-title">WHOIS Results — {target}</div>
          <table className="data-table">
            <tbody>
              <tr>
                <td className="label">Registrar</td>
                <td>{results.registrar || '—'}</td>
              </tr>
              <tr>
                <td className="label">Created</td>
                <td>{results.creation_date || '—'}</td>
              </tr>
              <tr>
                <td className="label">Expires</td>
                <td>{results.expiration_date || '—'}</td>
              </tr>
              <tr>
                <td className="label">Name Servers</td>
                <td>{renderNameServers(results.name_servers)}</td>
              </tr>
              <tr>
                <td className="label">Registrant / Org</td>
                <td>{results.registrant || '—'}</td>
              </tr>
              <tr>
                <td className="label">Status</td>
                <td>{renderStatus(results.status)}</td>
              </tr>
            </tbody>
          </table>

          {results.raw && (
            <details style={{ marginTop: '12px' }}>
              <summary style={{ color: '#9ca3af', fontSize: '12px', cursor: 'pointer' }}>
                Raw WHOIS (first 500 chars)
              </summary>
              <pre style={{
                marginTop: '8px',
                fontSize: '11px',
                color: '#6b7280',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                background: '#161b22',
                padding: '10px',
                borderRadius: '4px'
              }}>
                {results.raw}
              </pre>
            </details>
          )}
        </div>
      )}

      {(aiLoading || aiData) && (
        <AIPanel data={aiData} loading={aiLoading} />
      )}
    </div>
  )
}
