import { useRef, useCallback, useState, useEffect } from 'react'

export function useCanvas() {
  const canvasRef = useRef(null)
  const isDrawing = useRef(false)
  const [hasDrawing, setHasDrawing] = useState(false)

  // Initialize canvas with solid white background (prevents transparent black/dark mode issues)
  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
  }, [])

  const startDraw = useCallback((e) => {
    isDrawing.current = true
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left
    const y = (e.clientY ?? e.touches?.[0]?.clientY) - rect.top
    ctx.beginPath()
    ctx.moveTo(x, y)
  }, [])

  const draw = useCallback((e) => {
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left
    const y = (e.clientY ?? e.touches?.[0]?.clientY) - rect.top
    ctx.lineWidth = 22
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#202124'
    ctx.lineTo(x, y)
    ctx.stroke()
    setHasDrawing(true)
  }, [])

  const stopDraw = useCallback(() => { isDrawing.current = false }, [])

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setHasDrawing(false)
  }, [])

  const getPixels = useCallback(() => {
    const canvas = canvasRef.current

    // ── 1. Downscale to 28×28 to locate the bounding box ─────────────────────
    const tmp = document.createElement('canvas')
    tmp.width = 28; tmp.height = 28
    const tCtx = tmp.getContext('2d')
    tCtx.fillStyle = '#FFFFFF'
    tCtx.fillRect(0, 0, 28, 28)
    tCtx.drawImage(canvas, 0, 0, 28, 28)
    const tData = tCtx.getImageData(0, 0, 28, 28).data

    let minX = 28, maxX = -1, minY = 28, maxY = -1
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 28; x++) {
        if (tData[(y * 28 + x) * 4] < 200) {
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
    }
    if (maxX < 0) return Array(784).fill(0) // nothing drawn

    // Add 1px safety margin before cropping
    minX = Math.max(0, minX - 1); minY = Math.max(0, minY - 1)
    maxX = Math.min(27, maxX + 1); maxY = Math.min(27, maxY + 1)

    const bw = maxX - minX + 1
    const bh = maxY - minY + 1

    // ── 2. Crop the tight bounding box from the full-resolution 280×280 canvas ─
    // Preserves quality vs cropping from 28×28.
    const S = 10  // 280 / 28
    const cropX = minX * S
    const cropY = minY * S
    const cropW = bw * S
    const cropH = bh * S

    // ── 3. Fit into MNIST's 20×20 content area, preserving aspect ratio ────────
    // MNIST digits occupy a 20×20 region centered in the 28×28 frame (4px border).
    const scale  = 20 / Math.max(bw, bh)
    const destW  = Math.round(bw * scale)
    const destH  = Math.round(bh * scale)
    const destX  = Math.round(4 + (20 - destW) / 2)  // horizontally centered
    const destY  = Math.round(4 + (20 - destH) / 2)  // vertically centered

    const out = document.createElement('canvas')
    out.width = 28; out.height = 28
    const oCtx = out.getContext('2d')
    oCtx.fillStyle = '#FFFFFF'
    oCtx.fillRect(0, 0, 28, 28)
    // Draw: source = tight crop from 280×280, dest = scaled into 20×20 at center
    oCtx.drawImage(canvas, cropX, cropY, cropW, cropH, destX, destY, destW, destH)

    // ── 4. Extract 784 values — invert so background=0, digit=1 (MNIST format) ─
    const finalData = oCtx.getImageData(0, 0, 28, 28).data
    const pixels = []
    for (let i = 0; i < finalData.length; i += 4) {
      pixels.push(1 - finalData[i] / 255)
    }
    return pixels
  }, [])

  return { canvasRef, startDraw, draw, stopDraw, clearCanvas, getPixels, hasDrawing }
}
