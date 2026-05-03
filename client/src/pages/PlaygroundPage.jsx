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
    <div className="max-w-[1100px] mx-auto px-4 py-8 md:px-8 md:pb-16">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-[28px] font-medium text-[#202124] m-0 mb-2">
          Digit Playground
        </h1>
        <p className="text-[15px] md:text-base text-[#5F6368] m-0 mb-3 md:mb-4">
          Draw any digit 0–9 and watch the neural network predict it in real time.
        </p>
        <span className="inline-block bg-[#E8F0FE] text-[#1A73E8] text-xs font-medium px-3 py-1 md:px-[14px] rounded-full">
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
      <div className="flex flex-col lg:grid lg:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Left: canvas */}
        <div style={cardStyle} className="w-full lg:w-auto flex flex-col items-center lg:items-start">
          <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 16 }}>
            Draw
          </div>
          <DrawingCanvas onResult={setResult} />
        </div>

        {/* Right: prediction */}
        <div style={{ ...cardStyle, minHeight: 360 }} className="w-full">
          <div style={{ fontSize: 15, fontWeight: 500, color: '#202124', marginBottom: 16 }}>
            Prediction
          </div>
          <PredictionBar result={result} />
        </div>
      </div>
    </div>
  )
}
