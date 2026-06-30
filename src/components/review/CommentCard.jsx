import { useState } from 'react'
import PropTypes from 'prop-types'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus as vsDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import SeverityBadge from './SeverityBadge'
import CategoryBadge from './CategoryBadge'

/**
 * Expandable card for a single code review comment.
 * Header row toggles expand/collapse. Clicking anywhere calls onClick and expands.
 *
 * @param {{
 *   comment: { id: number, lineStart: number, lineEnd: number, category: string,
 *               severity: string, title: string, description?: string,
 *               suggestion?: string, refactoredCode?: string },
 *   isActive: boolean,
 *   onClick: (id: number) => void
 * }} props
 */
export default function CommentCard({ comment, isActive, onClick }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className={`border rounded-xl p-4 cursor-pointer transition-all duration-200 ${
        isActive
          ? 'border-blue-500/50 bg-blue-500/5'
          : 'border-gray-800 bg-gray-900 hover:border-gray-700'
      }`}
      onClick={() => { onClick(comment.id); setExpanded(true) }}
    >
      {/* Header row — stopPropagation so it can toggle without double-firing card onClick */}
      <div
        className="flex flex-wrap items-center gap-2 mb-2"
        onClick={(e) => { e.stopPropagation(); onClick(comment.id); setExpanded((v) => !v) }}
      >
        <SeverityBadge severity={comment.severity} />
        <CategoryBadge category={comment.category} />
        <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">
          L{comment.lineStart}–{comment.lineEnd}
        </span>
      </div>

      <p className="text-sm font-medium text-white">{comment.title}</p>

      {expanded && (
        <div className="mt-3 space-y-3">
          {comment.description && (
            <p className="text-sm text-gray-300 leading-relaxed">{comment.description}</p>
          )}

          {comment.suggestion && (
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                Suggestion
              </p>
              <p className="text-sm text-gray-300">{comment.suggestion}</p>
            </div>
          )}

          {comment.refactoredCode && (
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                Suggested fix
              </p>
              <div className="max-h-48 overflow-auto rounded-lg">
                <SyntaxHighlighter
                  language="java"
                  style={vsDark}
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.5rem',
                    fontSize: '0.75rem',
                    padding: '0.75rem',
                  }}
                >
                  {comment.refactoredCode}
                </SyntaxHighlighter>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

CommentCard.propTypes = {
  comment: PropTypes.shape({
    id: PropTypes.number.isRequired,
    lineStart: PropTypes.number.isRequired,
    lineEnd: PropTypes.number.isRequired,
    category: PropTypes.string.isRequired,
    severity: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    suggestion: PropTypes.string,
    refactoredCode: PropTypes.string,
  }).isRequired,
  isActive: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
}
