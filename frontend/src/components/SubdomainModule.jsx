import React, { useState, useRef } from 'react'
import AIPanel from './AIPanel.jsx'

export default function SubdomainModule({ accepted, onTargetChange }) {
  const [target, setTarget] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(0)
  const [total, setTotal] = useState(60)
  const [aiData, setAiData] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const esRef = useRef(null)

  function handleTargetChange(e) {
    const val = e.target.value
    setTarget(val)
    onTargetChange(val)
    setResults([])
    setAiData(null)
    setError(null)
    setProgress(0)
  }

  async function runAiAnalysis(foundResults, targetDomain) {
    if (foundResults.length === 0) return
    setAiLoading(true)
    try {
      const aiRes = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'subdomain',
          target: targetDomain,
          results: { found_subdomains: foundResults },
        }),
      })
      const aiJson = await aiRes.json()
      setAiData(aiJson)
    } catch (aiErr) {
      setAiData({ error: 'AI analysis request failed: ' + aiErr.message })
    } finally {
      setAiLoading(false)
    }
  }

  function handleScan() {
    if (!target.trim()) return

    // Close any existing stream
    if (esRef.current) {
      esRef.current.close()
      esRef.current = null
    }

    setLoading(true)
    setError(null)
    setResults([])
    setAiData(null)
    setProgress(0)
    setTotal(60)

    const found = []
    const url = `/api/subdomain/stream?target=${encodeURIComponent(target.trim())}`
    const es = new EventSource(url)
    esRef.current = es

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        if (data.done === true) {
          es.close()
          esRef.current = null
          setLoading(false)
          setProgress(100)
          runAiAnalysis(found, target.trim())
          return
        }

        if (data.progress !== undefined) {
          setProgress(data.progress)
          if (data.total !== undefined) setTotal(data.total)
          return
        }

        if (data.subdomain && data.status === 'found') {
          found.push({ subdomain: data.subdomain, ip: data.ip })
          setResults(prev => [...prev, { subdomain: data.subdomain, ip: data.ip }])
        }
      } catch (parseErr) {
        // Ignore parse errors for malformed events
      }
    }

    es.onerror = (err) => {
      // SSE closes after stream ends — this is normal
      if (esRef.current) {
        esRef.current.close()
        esRef.current = null
      }
      setLoading(false)
      if (found.length === 0 && progress === 0) {
        setError('Stream connection failed. Make sure the backend is running.')
      } else {
        setProgress(100)
        runAiAnalysis(found, target.trim())
      }
    }
  }

  function handleStop() {
    if (esRef.current) {
      esRef.current.close()
      esRef.current = null
    }
    setLoading(false)
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div className="module-header-top">
          <h2>🌐 Subdomain Discovery</h2>
          <span className="legal-badge legal-badge-caution">⚠ Caution — DNS probing</span>
        </div>
        <p>Enumerate subdomains using a common wordlist with live DNS resolution.</p>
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
        {loading ? (
          <button className="scan-btn" onClick={handleStop} style={{ background: '#6b7280' }}>
            Stop
          </button>
        ) : (
          <button
            className="scan-btn"
            disabled={!accepted || !target.trim()}
            onClick={handleScan}
          >
            Discover
          </button>
        )}
      </div>

      {!accepted && target.trim() && (
        <div className="error-text">Please accept the disclaimer to proceed.</div>
      )}

      {error && <div className="error-text">{error}</div>}

      {loading && (
        <div className="card">
          <div className="card-title">
            <div className="loading-row" style={{ marginBottom: '8px' }}>
              <div className="spinner" />
              <span>Scanning subdomains... <span className="found-count">{results.length} found</span></span>
            </div>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="progress-label">
            {progress}% complete ({Math.round((progress / 100) * total)} / {total} checked)
          </div>
        </div>
      )}

      {!loading && results.length === 0 && progress === 100 && (
        <div className="card">
          <div className="empty-state">No subdomains found for {target}</div>
        </div>
      )}

      {results.length > 0 && (
        <div className="card">
          <div className="card-title">
            Found Subdomains
            <span style={{ color: '#34d399', fontSize: '13px', fontWeight: '400', marginLeft: '8px' }}>
              ({results.length} found)
            </span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Subdomain</th>
                <th>IP Address</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td>{r.subdomain}</td>
                  <td>{r.ip}</td>
                  <td><span className="found-badge">FOUND</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(aiLoading || aiData) && (
        <AIPanel data={aiData} loading={aiLoading} />
      )}
    </div>
  )
}
