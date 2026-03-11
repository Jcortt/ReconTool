import React, { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import DisclaimerModal from './components/DisclaimerModal.jsx'
import WhoisModule from './components/WhoisModule.jsx'
import DnsModule from './components/DnsModule.jsx'
import SubdomainModule from './components/SubdomainModule.jsx'
import PortScanModule from './components/PortScanModule.jsx'

export default function App() {
  const [activeModule, setActiveModule] = useState('whois')
  // accepted: whether the user has accepted the disclaimer for the currentTarget
  const [accepted, setAccepted] = useState(false)
  // currentTarget: the last target that was committed (used to detect changes)
  const [currentTarget, setCurrentTarget] = useState('')
  // showModal: controls visibility of the disclaimer overlay
  const [showModal, setShowModal] = useState(false)

  /**
   * Called by each module whenever the user edits the target input.
   * If the new target is different from the last accepted target, revoke acceptance
   * and surface the disclaimer modal so the user must re-accept before scanning.
   */
  function handleTargetChange(newTarget) {
    if (newTarget.trim() === '') {
      // Empty target: no need for disclaimer
      setAccepted(false)
      setShowModal(false)
      setCurrentTarget('')
      return
    }

    if (newTarget !== currentTarget) {
      setCurrentTarget(newTarget)
      setAccepted(false)
      setShowModal(true)
    }
  }

  function handleAccept() {
    setAccepted(true)
    setShowModal(false)
  }

  function handleModuleChange(moduleId) {
    setActiveModule(moduleId)
  }

  const moduleProps = {
    accepted,
    onTargetChange: handleTargetChange,
  }

  return (
    <>
      {showModal && !accepted && (
        <DisclaimerModal onAccept={handleAccept} />
      )}

      <div className="app-container">
        <Sidebar activeModule={activeModule} onModuleChange={handleModuleChange} />

        <main className="main-content">
          <div style={{ display: activeModule === 'whois' ? 'block' : 'none' }}><WhoisModule {...moduleProps} /></div>
          <div style={{ display: activeModule === 'dns' ? 'block' : 'none' }}><DnsModule {...moduleProps} /></div>
          <div style={{ display: activeModule === 'subdomain' ? 'block' : 'none' }}><SubdomainModule {...moduleProps} /></div>
          <div style={{ display: activeModule === 'portscan' ? 'block' : 'none' }}><PortScanModule {...moduleProps} /></div>
        </main>
      </div>

      <div className="status-bar">
        {accepted ? (
          <>
            <span style={{ color: '#34d399', fontSize: '12px' }}>●</span>
            <span>Authorized — {currentTarget}</span>
          </>
        ) : currentTarget ? (
          <>
            <span style={{ color: '#f87171', fontSize: '12px' }}>●</span>
            <span>Authorization required for {currentTarget}</span>
          </>
        ) : (
          <>
            <span style={{ color: '#6b7280', fontSize: '12px' }}>●</span>
            <span>Enter a target domain or IP to begin</span>
          </>
        )}
        <span style={{ marginLeft: 'auto', color: '#4b5563' }}>ReconAI v1.0</span>
      </div>
    </>
  )
}
