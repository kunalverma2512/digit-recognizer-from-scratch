import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useSSE } from '../hooks/useSSE'
import { verifyAdminKey } from '../api/neuralApi'
import MetricsCard from '../components/MetricsCard'
import TrainingChart from '../components/TrainingChart'

// ── Styles ────────────────────────────────────────────────────────────────────
const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #E8EAED',
  borderRadius: 12,
  padding: 24,
  boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
}

function Spinner() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      style={{
        width: 16, height: 16, borderRadius: '50%',
        border: '2px solid #DADCE0', borderTopColor: '#FFFFFF', flexShrink: 0,
      }}
    />
  )
}

// ── Security flow steps shown in the modal ────────────────────────────────────
const SECURITY_STEPS = [
  { icon: '🔢', label: 'You type 9-digit PIN', sub: 'Never stored or logged anywhere' },
  { icon: '🔐', label: 'Browser hashes PIN (SHA-256)', sub: 'One-way — hash cannot be reversed' },
  { icon: '🌐', label: 'Only the hash travels over HTTPS', sub: 'Raw PIN never leaves your device' },
  { icon: '⏱️', label: 'Server: constant-time HMAC comparison', sub: 'Prevents timing side-channel attacks' },
  { icon: '🎫', label: 'Server issues one-time UUID token', sub: '10 min TTL • single-use • then discarded' },
]

// ── Admin Modal ───────────────────────────────────────────────────────────────
function AdminModal({ onSuccess, onClose }) {
  const [digits, setDigits] = useState(Array(9).fill(''))
  const [status, setStatus] = useState('idle')  // idle | loading | error
  const [errMsg, setErrMsg] = useState('')
  const inputRefs = useRef([])

  const handleDigit = useCallback((idx, val) => {
    const ch = val.replace(/\D/g, '').slice(-1)
    setDigits(prev => { const n = [...prev]; n[idx] = ch; return n })
    if (ch && idx < 8) inputRefs.current[idx + 1]?.focus()
  }, [])

  const handleKeyDown = useCallback((idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus()
    }
  }, [digits])

  const handlePaste = useCallback((e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 9)
    if (text.length === 9) {
      setDigits(text.split(''))
      inputRefs.current[8]?.focus()
    }
    e.preventDefault()
  }, [])

  const handleSubmit = useCallback(async () => {
    const pin = digits.join('')
    if (pin.length !== 9) return
    setStatus('loading')
    setErrMsg('')
    try {
      const { token } = await verifyAdminKey(pin)
      setStatus('success')
      setTimeout(() => onSuccess(token), 400)
    } catch {
      setStatus('error')
      setErrMsg('Incorrect admin key. Access denied.')
      setDigits(Array(9).fill(''))
      inputRefs.current[0]?.focus()
      setTimeout(() => setStatus('idle'), 2000)
    }
  }, [digits, onSuccess])

  const pinFull = digits.every(d => d !== '')

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0F1117',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 20,
          padding: '36px 32px',
          width: '100%',
          maxWidth: 520,
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          color: '#FFFFFF',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
          <h2 style={{ fontSize: 22, fontWeight: 600, margin: 0, marginBottom: 6 }}>
            Admin Access Required
          </h2>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', margin: 0 }}>
            Training is restricted to authorised administrators only
          </p>
        </div>

        {/* PIN inputs */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={el => inputRefs.current[i] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={e => handleDigit(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              onPaste={handlePaste}
              style={{
                width: 42, height: 52,
                borderRadius: 10,
                border: status === 'error'
                  ? '2px solid #EF4444'
                  : d ? '2px solid #6366F1' : '1px solid rgba(255,255,255,0.15)',
                background: status === 'error' ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.05)',
                color: '#FFFFFF',
                fontSize: 22,
                fontWeight: 600,
                textAlign: 'center',
                outline: 'none',
                fontFamily: 'Inter, monospace',
                transition: 'border-color 200ms, background 200ms',
              }}
            />
          ))}
        </div>

        {/* Error message */}
        <AnimatePresence>
          {status === 'error' && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: 'center', fontSize: 13, color: '#EF4444', marginBottom: 16, margin: '0 0 16px' }}
            >
              {errMsg}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          disabled={!pinFull || status === 'loading'}
          style={{
            width: '100%', height: 46, borderRadius: 10, border: 'none',
            background: pinFull && status !== 'loading'
              ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
              : 'rgba(255,255,255,0.08)',
            color: pinFull ? '#FFFFFF' : 'rgba(255,255,255,0.35)',
            fontSize: 15, fontWeight: 500,
            cursor: pinFull && status !== 'loading' ? 'pointer' : 'not-allowed',
            fontFamily: 'Inter, sans-serif',
            transition: 'all 200ms',
            marginBottom: 28,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          {status === 'loading' ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }}
              />
              Verifying...
            </>
          ) : 'Verify & Unlock Training'}
        </button>

        {/* Security flow diagram */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.07)',
          paddingTop: 20,
        }}>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: 1 }}>
            Security flow
          </p>
          {SECURITY_STEPS.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>{step.icon}</span>
              <div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', lineHeight: 1.4 }}>{step.label}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', lineHeight: 1.3 }}>{step.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Training Page ─────────────────────────────────────────────────────────────
export default function TrainingPage() {
  const { isTraining, isDone, error, epochs, startTraining, stopTraining } = useSSE()
  const [showModal, setShowModal] = useState(false)

  const handleStartClick = () => {
    if (isTraining) { stopTraining(); return }
    setShowModal(true)
  }

  const handleAuthSuccess = (token) => {
    setShowModal(false)
    startTraining(token)
  }

  return (
    <>
      <AnimatePresence>
        {showModal && (
          <AdminModal onSuccess={handleAuthSuccess} onClose={() => setShowModal(false)} />
        )}
      </AnimatePresence>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px 64px' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 500, color: '#202124', margin: 0, marginBottom: 8 }}>
            Train the Network
          </h1>
          <p style={{ fontSize: 16, color: '#5F6368', margin: 0, marginBottom: 24 }}>
            Watch the neural network learn in real time. Training runs on your local machine.
          </p>

          {/* CTA buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={handleStartClick}
              disabled={isDone && !isTraining}
              style={{
                height: 42, paddingLeft: 24, paddingRight: 24,
                borderRadius: 8, border: 'none',
                background: isTraining ? '#D93025' : isDone ? '#DADCE0' : '#1A73E8',
                color: '#FFFFFF', fontSize: 14, fontWeight: 500,
                cursor: isDone && !isTraining ? 'not-allowed' : 'pointer',
                transition: 'all 200ms ease', fontFamily: 'Inter, sans-serif',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {isTraining && <Spinner />}
              {isTraining ? 'Stop Training' : isDone ? 'Training Complete' : 'Start Training'}
            </button>

            {isDone && (
              <button
                onClick={() => window.location.reload()}
                style={{
                  height: 42, paddingLeft: 20, paddingRight: 20,
                  borderRadius: 8, border: '1px solid #1A73E8',
                  background: '#FFFFFF', color: '#1A73E8',
                  fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Train Again
              </button>
            )}
          </div>
        </div>

        {/* Success banner */}
        {isDone && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            style={{
              background: '#E6F4EA', border: '1px solid #B7DFC3', borderRadius: 10,
              padding: '12px 18px', marginBottom: 24, fontSize: 14, color: '#1E8E3E',
              display: 'flex', alignItems: 'center', gap: 8,
            }}
          >
            <span>✓</span>
            <span>
              Training complete! Model saved to server.{' '}
              <Link to="/" style={{ color: '#1557B0', fontWeight: 500 }}>Go to Playground →</Link>
            </span>
          </motion.div>
        )}

        {/* Error banner */}
        {error && (
          <div style={{
            background: '#FEF1F0', border: '1px solid #FCCAC7', borderRadius: 10,
            padding: '12px 18px', marginBottom: 24, fontSize: 14, color: '#D93025',
          }}>
            {error}
          </div>
        )}

        {/* Metrics */}
        <div style={{ ...cardStyle, marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 16 }}>Metrics</div>
          <MetricsCard epochs={epochs} isTraining={isTraining} isDone={isDone} />
        </div>

        {/* Chart */}
        <div style={cardStyle}>
          <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 16 }}>Loss & Accuracy</div>
          <TrainingChart epochs={epochs} />
        </div>
      </div>
    </>
  )
}
