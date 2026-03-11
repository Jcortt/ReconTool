import React, { useState } from 'react'

export default function DisclaimerModal({ onAccept }) {
  const [checked, setChecked] = useState(false)

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>⚠ Authorized Use Only</h2>
        <p>
          This tool is intended for authorized security testing and educational purposes only.
          Scanning systems without explicit permission from the owner is illegal and unethical.
        </p>
        <p>
          By proceeding, you confirm that you are the owner of the target system or have written
          authorization to test it. Unauthorized use may violate computer crime laws including
          the CFAA (US), Computer Misuse Act (UK), and similar legislation in other jurisdictions.
        </p>
        <label className="checkbox-row" onClick={() => setChecked(v => !v)}>
          <input
            type="checkbox"
            checked={checked}
            onChange={() => setChecked(v => !v)}
            onClick={e => e.stopPropagation()}
          />
          <span>
            I confirm I have explicit authorization to scan the target system and understand
            the legal implications.
          </span>
        </label>
        <button
          className="modal-btn"
          disabled={!checked}
          onClick={() => { if (checked) onAccept() }}
        >
          I Understand &amp; Accept
        </button>
      </div>
    </div>
  )
}
