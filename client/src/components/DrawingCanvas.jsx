import { motion } from 'framer-motion'
import { useCanvas } from '../hooks/useCanvas'
import { predictDigit } from '../api/neuralApi'
import { useState } from 'react'

export default function DrawingCanvas({ onResult }) {
  const { canvasRef, startDraw, draw, stopDraw, clearCanvas, getPixels, hasDrawing } = useCanvas()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handlePredict = async () => {
    if (!hasDrawing) return
    setIsLoading(true)
    setError(null)
    try {
      const pixels = getPixels()
      const result = await predictDigit(pixels)
      onResult(result)
    } catch {
      setError('Could not reach server. Is it running?')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    clearCanvas()
    onResult(null)
    setError(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <motion.div
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        style={{ position: 'relative', display: 'inline-block' }}
      >
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          className="drawing-canvas"
          style={{
            display: 'block',
            background: '#FFFFFF',
            border: '1px solid #E8EAED',
            borderRadius: 12,
            touchAction: 'none',
          }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={(e) => { e.preventDefault(); startDraw(e) }}
          onTouchMove={(e) => { e.preventDefault(); draw(e) }}
          onTouchEnd={stopDraw}
        />
        {!hasDrawing && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            flexDirection: 'column',
            gap: 8,
          }}>
            <span style={{ fontSize: 32, opacity: 0.15 }}>✏️</span>
            <span style={{ fontSize: 13, color: '#9AA0A6', fontWeight: 400 }}>
              Draw a digit here
            </span>
          </div>
        )}
      </motion.div>

      {error && (
        <div style={{
          fontSize: 12,
          color: '#D93025',
          padding: '8px 12px',
          background: '#FEF1F0',
          borderRadius: 8,
          border: '1px solid #FCCAC7',
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={handleClear}
          style={{
            flex: 1,
            height: 40,
            borderRadius: 8,
            border: '1px solid #1A73E8',
            background: '#FFFFFF',
            color: '#1A73E8',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 200ms ease',
            fontFamily: 'Inter, sans-serif',
          }}
          onMouseEnter={e => { e.target.style.background = '#E8F0FE' }}
          onMouseLeave={e => { e.target.style.background = '#FFFFFF' }}
        >
          Clear
        </button>
        <button
          onClick={handlePredict}
          disabled={!hasDrawing || isLoading}
          style={{
            flex: 2,
            height: 40,
            borderRadius: 8,
            border: 'none',
            background: !hasDrawing || isLoading ? '#DADCE0' : '#1A73E8',
            color: '#FFFFFF',
            fontSize: 14,
            fontWeight: 500,
            cursor: !hasDrawing || isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 200ms ease',
            fontFamily: 'Inter, sans-serif',
          }}
          onMouseEnter={e => { if (hasDrawing && !isLoading) e.target.style.background = '#1557B0' }}
          onMouseLeave={e => { if (hasDrawing && !isLoading) e.target.style.background = '#1A73E8' }}
        >
          {isLoading ? 'Predicting…' : 'Predict'}
        </button>
      </div>
    </div>
  )
}
