import { useCallback, useEffect, useMemo, useState } from 'react'
import { ProgressContext } from './useProgress.js'

const COMPLETED_KEY = 'learnfrench-a1:completed'
const SCORES_KEY = 'learnfrench-a1:scores'

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState(() => new Set(read(COMPLETED_KEY, [])))
  // Best quiz score per lesson, in percent.
  const [scores, setScores] = useState(() => read(SCORES_KEY, {}))

  useEffect(() => {
    localStorage.setItem(COMPLETED_KEY, JSON.stringify([...completed]))
  }, [completed])

  useEffect(() => {
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores))
  }, [scores])

  const toggle = useCallback((id) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const recordScore = useCallback((id, pct) => {
    setScores((prev) => (prev[id] !== undefined && prev[id] >= pct ? prev : { ...prev, [id]: pct }))
  }, [])

  const reset = useCallback(() => {
    setCompleted(new Set())
    setScores({})
  }, [])

  const value = useMemo(() => ({ completed, scores, toggle, recordScore, reset }), [completed, scores, toggle, recordScore, reset])
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
