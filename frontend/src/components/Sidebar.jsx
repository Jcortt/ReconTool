import React from 'react'

const MODULES = [
  { id: 'whois', label: 'WHOIS Lookup', icon: '🔍' },
  { id: 'dns', label: 'DNS Enumeration', icon: '📡' },
  { id: 'subdomain', label: 'Subdomain Discovery', icon: '🌐' },
  { id: 'portscan', label: 'Port Scan', icon: '🔌' },
]

export default function Sidebar({ activeModule, onModuleChange }) {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        ReconAI
        <span>Security Recon Tool</span>
      </div>
      <nav className="sidebar-nav">
        {MODULES.map(mod => (
          <div
            key={mod.id}
            className={`nav-item${activeModule === mod.id ? ' active' : ''}`}
            onClick={() => onModuleChange(mod.id)}
          >
            <span className="nav-icon">{mod.icon}</span>
            {mod.label}
          </div>
        ))}
      </nav>
    </div>
  )
}
