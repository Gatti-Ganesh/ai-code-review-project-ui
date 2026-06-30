import { useState } from 'react'
import PropTypes from 'prop-types'
import { Loader2 } from 'lucide-react'
import { useReviewStream } from '../../hooks/useReviewStream'
import ProgressBar from './ProgressBar'

/**
 * SSE-driven progress banner shown while a review session is IN_PROGRESS.
 * Streams comments to the parent via onNewComment and tracks per-file progress locally.
 *
 * @param {{ sessionId: string, totalFiles: number, onNewComment: Function }} props
 */
export default function AnalysisProgress({ sessionId, totalFiles, onNewComment }) {
  const [filesProcessed, setFilesProcessed] = useState(0)
  const [currentFile, setCurrentFile] = useState('')
  const [streamError, setStreamError] = useState(null)

  useReviewStream(sessionId, {
    onComment: (comment) => {
      onNewComment(comment)
    },
    onProgress: (data) => {
      const message = typeof data === 'string' ? data : (data?.message ?? '')
      if (message.startsWith('Reviewing:')) {
        setCurrentFile(message.replace('Reviewing: ', ''))
        setFilesProcessed((p) => p + 1)
      }
      // "Starting review..." and other messages are intentionally ignored
    },
    onError: (msg) => setStreamError(msg),
  })

  const progressValue = Math.min(
    Math.round((filesProcessed / Math.max(totalFiles, 1)) * 100),
    95
  )

  return (
    <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-xl p-4 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Loader2 className="animate-spin text-yellow-400" size={16} />
        <span className="text-yellow-400 text-sm font-medium">Analysis in progress...</span>
      </div>
      {currentFile && (
        <p className="text-gray-400 text-xs mb-3 truncate">Processing: {currentFile}</p>
      )}
      <ProgressBar
        value={progressValue}
        label={`${filesProcessed} of ${totalFiles} files`}
      />
      {streamError && (
        <p className="text-red-400 text-xs mt-2">{streamError}</p>
      )}
    </div>
  )
}

AnalysisProgress.propTypes = {
  sessionId: PropTypes.string.isRequired,
  totalFiles: PropTypes.number.isRequired,
  onNewComment: PropTypes.func.isRequired,
}
