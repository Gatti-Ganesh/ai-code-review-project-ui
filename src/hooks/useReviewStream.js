import { useEffect } from 'react'

/**
 * Subscribes to the SSE stream for a review session.
 * Calls onComment for each new comment event.
 * Calls onProgress for progress messages.
 * Calls onComplete when the session finishes.
 * Calls onError if the stream errors.
 * Automatically closes the connection on component unmount.
 *
 * Note: EventSource does not support custom headers. The backend SSE endpoint
 * must accept the JWT via query param (?token=...) rather than Authorization header.
 *
 * @param {string|null} sessionId
 * @param {{ onComment?: Function, onProgress?: Function, onComplete?: Function, onError?: Function }} handlers
 */
export function useReviewStream(sessionId, { onComment, onProgress, onComplete, onError }) {
  useEffect(() => {
    if (!sessionId) return

    const token = localStorage.getItem('auth_token')
    const url = `/api/v1/reviews/${sessionId}/stream?token=${token}`
    const evtSource = new EventSource(url)

    evtSource.addEventListener('comment', (e) => {
      try { onComment?.(JSON.parse(e.data)) } catch {}
    })
    evtSource.addEventListener('progress', (e) => {
      try { onProgress?.(JSON.parse(e.data)) } catch {}
    })
    evtSource.addEventListener('complete', () => {
      onComplete?.()
      evtSource.close()
    })
    evtSource.addEventListener('error', (e) => {
      onError?.('Stream connection lost')
      evtSource.close()
    })

    return () => evtSource.close()
  }, [sessionId])
}
