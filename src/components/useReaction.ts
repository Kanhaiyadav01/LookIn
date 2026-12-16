import { useEffect, useState } from 'react'

// Each activation can replay the effect, including when motion is disabled.
export function useReaction(duration: number) {
  const [key, setKey] = useState(0)
  useEffect(() => {
    if (!key) return
    const timer = window.setTimeout(() => setKey(0), duration)
    return () => window.clearTimeout(timer)
  }, [key, duration])
  return [key, () => setKey((n) => n + 1)] as const
}
