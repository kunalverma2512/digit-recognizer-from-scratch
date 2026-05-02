import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DrawingCanvas from '../components/DrawingCanvas'
import PredictionBar from '../components/PredictionBar'
import { checkModelStatus } from '../api/neuralApi'

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #E8EAED',
  borderRadius: 12,
  padding: 24,
  boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
}

export default function PlaygroundPage() {
  const [result, setResult] = useState(null)
  const [modelExists, setModelExists] = useState(null) // null = loading

  useEffect(() => {
    checkModelStatus()
      .then(data => setModelExists(data.exists))
      .catch(() => setModelExists(false))
  }, [])

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px 64px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, color: '#202124', margin: 0, marginBottom: 8 }}>
          Digit Playground
        </h1>
        <p style={{ fontSize: 16, color: '#5F6368', margin: 0, marginBottom: 14 }}>
          Draw any digit 0–9 and watch the neural network predict it in real time.
        </p>
        <span style={{
          display: 'inline-block',
          background: '#E8F0FE',
          color: '#1A73E8',
          fontSize: 12,
          fontWeight: 500,
          padding: '4px 14px',
          borderRadius: 24,
        }}>
          Model: Trained on 60,000 MNIST images
        </span>
      </div>

      {/* Model status banner */}
      {modelExists === false && (
        <div style={{
          background: '#FEF9E7',
          border: '1px solid #FCE38A',
          borderRadius: 10,
          padding: '12px 18px',
          marginBottom: 24,
          fontSize: 14,
          color: '#856404',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span>⚠️</span>
          <span>
            No trained model found. Go to the{' '}
            <Link to="/train" style={{ color: '#1A73E8', fontWeight: 500 }}>Train page</Link>
            {' '}first.
          </span>
        </div>
      )}

      {/* Main content */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr',
        gap: 24,
        alignItems: 'start',
      }}>
        {/* Left: canvas */}
        <div style={cardStyle}>
          <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 16 }}>
            Draw
          </div>
          <DrawingCanvas onResult={setResult} />
        </div>

        {/* Right: prediction */}
        <div style={{ ...cardStyle, minHeight: 360 }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 16 }}>
            Prediction
          </div>
          <PredictionBar result={result} />
        </div>
      </div>
    </div>
  )
}
