import React from 'react'

function SeverityBadge({ severity }) {
  const cls = {
    Info: 'badge badge-info',
    Low: 'badge badge-low',
    Medium: 'badge badge-medium',
    High: 'badge badge-high',
  }[severity] || 'badge badge-info'

  return <span className={cls}>{severity}</span>
}

export default function AIPanel({ data, loading }) {
  if (loading) {
    return (
      <div className="ai-panel">
        <div className="card">
          <div className="loading-row">
            <div className="spinner" />
            <span>Analyzing with Claude AI...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!data) return null

  if (data.error) {
    return (
      <div className="ai-panel">
        <div className="card">
          <div className="card-title">AI Analysis (Claude)</div>
          <div className="error-text">{data.error}</div>
        </div>
      </div>
    )
  }

  const { interpretation, risk_tags, next_steps } = data

  return (
    <div className="ai-panel">
      <div className="card">
        <div className="card-title">
          <span>AI Analysis (Claude)</span>
        </div>

        {interpretation && (
          <div className="ai-section">
            <h4>Findings Interpretation</h4>
            <p>{interpretation}</p>
          </div>
        )}

        {risk_tags && risk_tags.length > 0 && (
          <div className="ai-section">
            <h4>Risk &amp; Severity Tags</h4>
            {risk_tags.map((tag, i) => (
              <div key={i} className="risk-tag-row">
                <div>
                  <SeverityBadge severity={tag.severity} />
                </div>
                <div className="risk-tag-info">
                  <div className="risk-tag-finding">{tag.finding}</div>
                  {tag.description && (
                    <div className="risk-tag-desc">{tag.description}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {next_steps && next_steps.length > 0 && (
          <div className="ai-section">
            <h4>Suggested Next Steps</h4>
            <ol>
              {next_steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
