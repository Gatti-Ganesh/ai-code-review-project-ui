import { useNavigate } from 'react-router-dom'
import { Github, FileCode, FileSearch } from 'lucide-react'
import { useReviews } from '../../hooks/useReviews'

const STATUS_CONFIG = {
  PENDING: {
    badge: 'bg-gray-700 text-gray-400',
    label: 'Pending',
    pulse: false,
  },
  IN_PROGRESS: {
    badge: 'bg-yellow-400/20 text-yellow-400',
    label: 'Analyzing',
    pulse: true,
  },
  COMPLETED: {
    badge: 'bg-green-400/20 text-green-400',
    label: 'Completed',
    pulse: false,
  },
  FAILED: {
    badge: 'bg-red-400/20 text-red-400',
    label: 'Failed',
    pulse: false,
  },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.PENDING
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${cfg.badge}`}
    >
      {cfg.pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
      )}
      {cfg.label}
    </span>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-5 h-5 rounded bg-gray-700 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-700 rounded w-2/3" />
          <div className="h-3 bg-gray-700 rounded w-1/4" />
        </div>
        <div className="flex items-center gap-4">
          <div className="h-6 bg-gray-700 rounded-full w-20" />
          <div className="h-3 bg-gray-700 rounded w-16" />
        </div>
      </div>
    </div>
  )
}

/**
 * Paginated list of past code review sessions with loading skeleton,
 * empty state, and error handling.
 */
export default function ReviewDashboard() {
  const { data, isLoading, isError } = useReviews(0)
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="space-y-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-red-400 text-sm bg-red-400/10 rounded-xl px-4 py-3">
        Failed to load reviews. Please try again.
      </div>
    )
  }

  const sessions = Array.isArray(data?.content)
    ? data.content
    : Array.isArray(data)
    ? data
    : []

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-gray-500">
        <FileSearch className="w-10 h-10 mb-3 text-gray-600" />
        <p className="text-sm font-medium">No reviews yet</p>
        <p className="text-xs mt-1 text-gray-600">
          Upload a file or analyze a GitHub repo to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => {
        const sessionId = session.id ?? session.sessionId
        const isGitHub = session.sourceType === 'GITHUB'
        const Icon = isGitHub ? Github : FileCode
        const issueCount = session.totalIssues ?? session.issueCount ?? null
        const date = session.createdAt
          ? new Date(session.createdAt).toLocaleDateString()
          : '—'

        return (
          <div
            key={sessionId}
            onClick={() => navigate(`/review/${sessionId}`)}
            className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-4">
              <Icon className="w-5 h-5 text-gray-400 shrink-0" />

              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-200 truncate">
                  {session.sourceRef ?? 'Unknown source'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {session.status === 'IN_PROGRESS'
                    ? 'Analyzing…'
                    : issueCount != null
                    ? `${issueCount} issue${issueCount !== 1 ? 's' : ''} found`
                    : '—'}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <StatusBadge status={session.status} />
                <span className="text-xs text-gray-500">{date}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
