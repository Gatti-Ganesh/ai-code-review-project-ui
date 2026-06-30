import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useReview, useFileContent } from '../hooks/useReviews'
import CodeViewer from '../components/review/CodeViewer'
import CommentPanel from '../components/review/CommentPanel'
import AnalysisProgress from '../components/progress/AnalysisProgress'

export default function ReviewPage() {
  const { sessionId } = useParams()
  const { data: session, isLoading, isError, refetch } = useReview(sessionId)

  const [activeCommentId, setActiveCommentId] = useState(null)
  const [streamComments, setStreamComments]   = useState([])
  const [selectedFileId, setSelectedFileId]   = useState(null)

  const commentRefs = useRef({})

  // Set first file as selected once session data arrives
  useEffect(() => {
    if (session?.files?.length && selectedFileId == null) {
      setSelectedFileId(session.files[0].id)
    }
  }, [session?.files]) // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll active comment card into view
  useEffect(() => {
    if (!activeCommentId) return
    commentRefs.current[activeCommentId]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    })
  }, [activeCommentId])

  const selectedFile = useMemo(() => {
    if (!session?.files?.length) return null
    if (selectedFileId == null) return session.files[0]
    return (
      session.files.find((f) => Number(f.id) === Number(selectedFileId)) ??
      session.files[0]
    )
  }, [session?.files, selectedFileId])

  // Lazy-fetch file content via React Query — only fires when session doesn't
  // include inline content (backend omits it for bandwidth reasons).
  // React Query provides automatic retries and per-file caching.
  const contentQueryEnabled = !!sessionId && !!selectedFileId && !selectedFile?.content
  const {
    data: fetchedContent,
    isLoading: isContentLoading,
    isError: isContentError,
    refetch: refetchContent,
  } = useFileContent(sessionId, selectedFileId)

  // Merge persisted comments with live SSE comments
  const allComments = useMemo(() => {
    const base = selectedFile?.comments ?? []
    const seen = new Set(base.map((c) => c.id))
    const merged = [...base]
    for (const c of streamComments) {
      if (Number(c.fileId) === Number(selectedFileId) && !seen.has(c.id)) {
        merged.push(c)
      }
    }
    return merged
  }, [selectedFile, streamComments, selectedFileId])

  // Prefer content embedded in session response; fall back to lazily fetched data.
  // Handle both plain-string and { content: string } API response shapes.
  const rawContent = selectedFile?.content ?? fetchedContent
  const code = typeof rawContent === 'string'
    ? rawContent
    : (rawContent?.content ?? '')

  // ── Loading / error states ───────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-gray-400">Failed to load review.</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-sm text-gray-200 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  // ── Main layout ──────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col md:flex-row gap-6 md:h-[calc(100vh-8rem)]">
      {/* Left 60% — file selector + progress + code viewer */}
      <div className="flex-[3] flex flex-col gap-4 min-w-0">

        {/* File tab bar — only shown when there are multiple files */}
        {session?.files?.length > 1 && (
          <div className="flex gap-2 overflow-x-auto [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-gray-900 [&::-webkit-scrollbar-thumb]:bg-gray-700 [&::-webkit-scrollbar-thumb]:rounded-full">
            {session.files.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFileId(f.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  Number(selectedFileId) === Number(f.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {f.filePath.split('/').pop()}
              </button>
            ))}
          </div>
        )}

        {/* SSE-driven progress banner */}
        {session?.status === 'IN_PROGRESS' && (
          <AnalysisProgress
            sessionId={sessionId}
            totalFiles={session.totalFiles ?? session.files?.length ?? 1}
            onNewComment={(c) => setStreamComments((prev) => [...prev, c])}
          />
        )}

        {/* Content fetch states — only shown while no code is available */}
        {isContentLoading && !code && (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Loader2 className="animate-spin" size={14} />
            Loading file content…
          </div>
        )}

        {isContentError && !code && (
          <div className="flex items-center gap-3 text-sm text-red-400">
            Failed to load file content.
            <button
              onClick={() => refetchContent()}
              className="text-blue-400 hover:text-blue-300 underline"
            >
              Retry
            </button>
          </div>
        )}

        <CodeViewer
          code={code}
          language={selectedFile?.language ?? 'javascript'}
          comments={allComments}
          activeCommentId={activeCommentId}
          onLineClick={setActiveCommentId}
        />
      </div>

      {/* Right 40% — comment panel */}
      <div className="flex-[2] overflow-hidden flex flex-col">
        <h2 className="text-sm font-medium text-gray-400 mb-3">Issues</h2>
        <CommentPanel
          comments={allComments}
          activeCommentId={activeCommentId}
          onCommentClick={setActiveCommentId}
          commentRefs={commentRefs}
        />
      </div>
    </div>
  )
}
