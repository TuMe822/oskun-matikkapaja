import { useCallback, useEffect, useState } from 'react'
import type { Session } from '../engine'

export function useCountdown(session: Session, seconds: number | undefined) {
  const [deadline] = useState(() => {
    if (seconds === undefined) return
    // Include device sleep, but don't grant extra time if the system clock moves back.
    const duration = seconds * 1000
    return { wall: Date.now() + duration, monotonic: performance.now() + duration }
  })
  const [remaining, setRemaining] = useState(seconds)
  const expired = remaining === 0

  // Timers can run late in background tabs. Check the same deadline on input.
  const checkTime = useCallback(() => {
    if (deadline === undefined) return
    const left = Math.min(deadline.wall - Date.now(), deadline.monotonic - performance.now())
    const ms = session.finished ? 0 : Math.max(0, Math.ceil(left))
    if (ms === 0) session.finish()
    setRemaining(Math.ceil(ms / 1000))
    return ms
  }, [deadline, session])

  useEffect(() => {
    if (deadline === undefined || expired) return
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      clearTimeout(timer)
      const ms = checkTime()
      // Align each update with the next whole second, even after a delayed tick.
      if (ms) timer = setTimeout(tick, ms % 1000 || 1000)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('pageshow', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('pageshow', tick)
    }
  }, [checkTime, deadline, expired])

  return { remaining, canPlay: () => checkTime() !== 0 }
}
