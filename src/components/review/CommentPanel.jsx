import { useState } from 'react'
import PropTypes from 'prop-types'
import CommentCard from './CommentCard'

const ALL_SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO']
const ALL_CATEGORIES = ['BUG', 'SECURITY', 'SMELL', 'PERFORMANCE', 'REFACTOR', 'INFO']
const SEVERITY_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, INFO: 4 }

function FilterDropdown({ label, options, selected, onToggle }) {
  return (
    <details className="relative">
      <summary className="cursor-pointer list-none select-none text-sm text-gray-400 hover:text-gray-200">
        {label} ▾
      </summary>
      <div className="absolute top-6 left-0 z-10 bg-gray-800 border border-gray-700 rounded-lg p-3 space-y-2 shadow-xl min-w-[160px]">
        {options.map((opt) => (
          <label
            key={opt}
            className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selected.has(opt)}
              onChange={() => onToggle(opt)}
              className="accent-blue-500"
            />
            {opt}
          </label>
        ))}
      </div>
    </details>
  )
}

/**
 * Filterable, sortable list of code review comments.
 * Uses a ref map (commentRefs) to enable parent-driven scroll-to-comment.
 *
 * @param {{
 *   comments: Array,
 *   activeCommentId: number|null,
 *   onCommentClick: Function,
 *   commentRefs: React.MutableRefObject<object>
 * }} props
 */
export default function CommentPanel({ comments, activeCommentId, onCommentClick, commentRefs }) {
  const [severities, setSeverities] = useState(() => new Set(ALL_SEVERITIES))
  const [categories, setCategories] = useState(() => new Set(ALL_CATEGORIES))
  const [sortBy, setSortBy] = useState('severity')

  function toggleSeverity(s) {
    setSeverities((prev) => {
      const next = new Set(prev)
      next.has(s) ? next.delete(s) : next.add(s)
      return next
    })
  }

  function toggleCategory(c) {
    setCategories((prev) => {
      const next = new Set(prev)
      next.has(c) ? next.delete(c) : next.add(c)
      return next
    })
  }

  const filtered = comments
    .filter((c) => severities.has(c.severity) && categories.has(c.category))
    .sort((a, b) => {
      if (sortBy === 'severity') {
        return (SEVERITY_ORDER[a.severity] ?? 5) - (SEVERITY_ORDER[b.severity] ?? 5)
      }
      if (sortBy === 'line') return a.lineStart - b.lineStart
      if (sortBy === 'category') return a.category.localeCompare(b.category)
      return 0
    })

  return (
    <div className="flex flex-col gap-3 overflow-y-auto max-h-[70vh]">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 pb-3 border-b border-gray-800 sticky top-0 bg-gray-950 z-10">
        <span className="text-gray-400 text-sm">{filtered.length} issues found</span>

        <FilterDropdown
          label="Severity"
          options={ALL_SEVERITIES}
          selected={severities}
          onToggle={toggleSeverity}
        />
        <FilterDropdown
          label="Category"
          options={ALL_CATEGORIES}
          selected={categories}
          onToggle={toggleCategory}
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="ml-auto bg-gray-800 border border-gray-700 text-sm text-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="severity">Sort: Severity</option>
          <option value="line">Sort: Line</option>
          <option value="category">Sort: Category</option>
        </select>
      </div>

      {/* Comment list */}
      {filtered.length === 0 ? (
        <p className="text-gray-500 text-center text-sm py-8">
          No issues match your filters.
        </p>
      ) : (
        filtered.map((comment) => (
          <div
            key={comment.id}
            ref={(el) => { commentRefs.current[comment.id] = el }}
          >
            <CommentCard
              comment={comment}
              isActive={activeCommentId === comment.id}
              onClick={onCommentClick}
            />
          </div>
        ))
      )}
    </div>
  )
}

CommentPanel.propTypes = {
  comments: PropTypes.array.isRequired,
  activeCommentId: PropTypes.number,
  onCommentClick: PropTypes.func.isRequired,
  commentRefs: PropTypes.shape({ current: PropTypes.object }).isRequired,
}
