import { useState, useRef, useCallback } from 'react'
import { startTrainingStream } from '../api/neuralApi'

export function useSSE() {
  const [isTraining, setIsTraining] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState(null)
  const [epochs, setEpochs] = useState([])
  const esRef = useRef(null)

  // token is passed in from TrainingPage after admin auth
  const startTraining = useCallback((token) => {
    setEpochs([])
    setIsDone(false)
    setError(null)
    setIsTraining(true)

    esRef.current = startTrainingStream(
      token,
      (data) => setEpochs(prev => [...prev, data]),
      () => { setIsTraining(false); setIsDone(true) },
      () => { setIsTraining(false); setError('Connection lost. Is the server running?') }
    )
  }, [])

  const stopTraining = useCallback(() => {
    esRef.current?.close()
    setIsTraining(false)
  }, [])

  return { isTraining, isDone, error, epochs, startTraining, stopTraining }
}
