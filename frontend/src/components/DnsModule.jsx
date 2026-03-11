import React, { useState } from 'react'
import AIPanel from './AIPanel.jsx'

const RECORD_ORDER = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME']

export default function DnsModule({ accepted, onTargetChange }) {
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
      const res = await fetch('/api/dns/', {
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

      setResults(data.records || {})
      setLoading(false)

      // AI analysis
      setAiLoading(true)
      try {
        const aiRes = await fetch('/api/ai/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ module: 'dns', target: target.trim(), results: data.records }),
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

  function renderRecordValue(rtype, record) {
    if (rtype === 'MX') {
      if (typeof record === 'object' && record !== null) {
        return `[${record.preference}] ${record.exchange}`
      }
    }
    return String(record)
  }

  function hasAnyRecords(records) {
    return Object.values(records).some(arr => arr && arr.length > 0)
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div className="module-header-top">
          <h2>📡 DNS Enumeration</h2>
          <span className="legal-badge legal-badge-safe">✓ Safe — Passive lookup</span>
        </div>
        <p>Query DNS records including A, AAAA, MX, TXT, NS, and CNAME records.</p>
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
          {loading ? 'Querying...' : 'Query DNS'}
        </button>
      </div>

      {!accepted && target.trim() && (
        <div className="error-text">Please accept the disclaimer to proceed.</div>
      )}

      {error && <div className="error-text">{error}</div>}

      {loading && (
        <div className="loading-row">
          <div className="spinner" />
          <span>Querying DNS records...</span>
        </div>
      )}

      {results && !loading && (
        <>
          {!hasAnyRecords(results) && (
            <div className="card">
              <div className="empty-state">No DNS records found for {target}</div>
            </div>
          )}

          {RECORD_ORDER.map(rtype => {
            const records = results[rtype]
            if (!records || records.length === 0) return null
            return (
              <div className="card" key={rtype}>
                <div className="card-title">
                  <span className="record-type-label">{rtype}</span>
                  {rtype === 'A' && 'IPv4 Addresses'}
                  {rtype === 'AAAA' && 'IPv6 Addresses'}
                  {rtype === 'MX' && 'Mail Servers'}
                  {rtype === 'TXT' && 'TXT Records'}
                  {rtype === 'NS' && 'Name Servers'}
                  {rtype === 'CNAME' && 'CNAME Records'}
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record, i) => (
                      <tr key={i}>
                        <td style={{ width: '40px', color: '#6b7280' }}>{i + 1}</td>
                        <td>{renderRecordValue(rtype, record)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </>
      )}

      {(aiLoading || aiData) && (
        <AIPanel data={aiData} loading={aiLoading} />
      )}
    </div>
  )
}
