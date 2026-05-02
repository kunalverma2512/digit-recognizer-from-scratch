import { motion } from 'framer-motion'

export default function PredictionBar({ result }) {
  if (!result) {
    return (
      <div style={{
        height: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#9AA0A6',
        fontSize: 14,
        fontWeight: 400,
      }}>
        Prediction will appear here
      </div>
    )
  }

  const { prediction, confidences } = result
  const maxConf = Math.max(...confidences)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Big prediction display */}
      <div style={{ textAlign: 'center', paddingBottom: 8, borderBottom: '1px solid #F1F3F4' }}>
        <div style={{ fontSize: 64, fontWeight: 600, color: '#1A73E8', lineHeight: 1 }}>
          {prediction}
        </div>
        <div style={{ fontSize: 13, color: '#5F6368', marginTop: 6 }}>Predicted Digit</div>
      </div>

      {/* Confidence bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {confidences.map((conf, digit) => {
          const isTop = digit === prediction
          const pct = maxConf > 0 ? (conf / maxConf) * 100 : 0
          const displayPct = (conf * 100).toFixed(1)
          return (
            <div key={digit} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                width: 16,
                fontSize: 12,
                color: isTop ? '#1A73E8' : '#5F6368',
                fontWeight: isTop ? 600 : 400,
                textAlign: 'right',
                flexShrink: 0,
              }}>
                {digit}
              </span>
              <div style={{
                flex: 1,
                height: 8,
                background: '#F1F3F4',
                borderRadius: 4,
                overflow: 'hidden',
              }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  style={{
                    height: '100%',
                    background: isTop ? '#1A73E8' : '#DADCE0',
                    borderRadius: 4,
                  }}
                />
              </div>
              <span style={{
                width: 36,
                fontSize: 12,
                color: isTop ? '#1A73E8' : '#5F6368',
                fontWeight: isTop ? 600 : 400,
                textAlign: 'right',
                flexShrink: 0,
              }}>
                {displayPct}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
