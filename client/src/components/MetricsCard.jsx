import { motion } from 'framer-motion'

const TOTAL_EPOCHS = 20

const MetricBox = ({ label, value }) => (
  <div style={{
    background: '#FFFFFF',
    border: '1px solid #E8EAED',
    borderRadius: 12,
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  }}>
    <span style={{ fontSize: 12, color: '#5F6368', fontWeight: 400 }}>{label}</span>
    <span style={{ fontSize: 22, fontWeight: 500, color: '#202124' }}>{value}</span>
  </div>
)

export default function MetricsCard({ epochs, isTraining, isDone }) {
  const latest = epochs[epochs.length - 1]

  const currentEpoch = latest ? `${latest.epoch} / ${TOTAL_EPOCHS}` : '— / —'
  const currentLoss = latest ? latest.loss.toFixed(4) : '—'
  const currentAccuracy = latest ? `${(latest.accuracy * 100).toFixed(1)}%` : '—'

  let statusNode
  if (isTraining) {
    statusNode = (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: 8, height: 8, borderRadius: '50%', background: '#1A73E8', flexShrink: 0 }}
        />
        <span style={{ fontSize: 22, fontWeight: 500, color: '#1A73E8' }}>Training…</span>
      </div>
    )
  } else if (isDone) {
    statusNode = <span style={{ fontSize: 22, fontWeight: 500, color: '#1E8E3E' }}>Complete ✓</span>
  } else {
    statusNode = <span style={{ fontSize: 22, fontWeight: 500, color: '#9AA0A6' }}>Not started</span>
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: 16,
    }}>
      <MetricBox label="Current Epoch" value={currentEpoch} />
      <MetricBox label="Current Loss" value={currentLoss} />
      <MetricBox label="Current Accuracy" value={currentAccuracy} />
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E8EAED',
        borderRadius: 12,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}>
        <span style={{ fontSize: 12, color: '#5F6368', fontWeight: 400 }}>Status</span>
        {statusNode}
      </div>
    </div>
  )
}
