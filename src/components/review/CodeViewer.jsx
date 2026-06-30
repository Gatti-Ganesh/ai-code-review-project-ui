import { useMemo } from 'react'
import PropTypes from 'prop-types'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus as vsDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

const LANG_MAP = {
  java:       'java',
  javascript: 'javascript',
  typescript: 'typescript',
  python:     'python',
  go:         'go',
  csharp:     'csharp',
}

function normalizeLanguage(lang) {
  return LANG_MAP[lang?.toLowerCase()] ?? 'javascript'
}

/**
 * Syntax-highlighted code viewer with per-line comment indicators.
 * Flagged lines are clickable; the active comment's lines are amber-highlighted.
 *
 * @param {{
 *   code: string,
 *   language: string,
 *   comments: Array<{ id: number, lineStart: number, lineEnd: number }>,
 *   activeCommentId: number|null,
 *   onLineClick: (commentId: number) => void
 * }} props
 */
export default function CodeViewer({
  code = '',
  language = 'javascript',
  comments = [],
  activeCommentId = null,
  onLineClick,
}) {
  const normalizedLang = normalizeLanguage(language)

  const flaggedLines = useMemo(() => {
    const map = new Map()
    comments.forEach((comment) => {
      for (let line = comment.lineStart; line <= comment.lineEnd; line++) {
        if (!map.has(line)) map.set(line, [])
        map.get(line).push(comment)
      }
    })
    return map
  }, [comments])

  const activeLines = useMemo(() => {
    if (!activeCommentId) return new Set()
    const comment = comments.find((c) => c.id === activeCommentId)
    if (!comment) return new Set()
    const lines = new Set()
    for (let line = comment.lineStart; line <= comment.lineEnd; line++) {
      lines.add(line)
    }
    return lines
  }, [comments, activeCommentId])

  const lineProps = (lineNumber) => {
    if (activeLines.has(lineNumber)) {
      return { style: { background: '#854d0e33', display: 'block' } }
    }
    if (flaggedLines.has(lineNumber)) {
      return {
        style: { background: '#713f1220', display: 'block', cursor: 'pointer' },
        onClick: () => onLineClick(flaggedLines.get(lineNumber)[0].id),
      }
    }
    return {}
  }

  // FIX 4: explicit empty-string check + removed stale console.log
  if (!code || code.trim().length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 font-mono text-sm border border-gray-800 rounded-xl bg-gray-900">
        Select a file to view code
      </div>
    )
  }

  return (
    <div className="font-mono text-sm overflow-auto max-h-[70vh] rounded-xl border border-gray-800 bg-gray-900">
      <SyntaxHighlighter
        language={normalizedLang}
        style={vsDark}
        showLineNumbers
        wrapLines
        lineProps={lineProps}
        customStyle={{ background: 'transparent', margin: 0, padding: '1rem' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}

CodeViewer.propTypes = {
  code: PropTypes.string,
  language: PropTypes.string,
  comments: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      lineStart: PropTypes.number.isRequired,
      lineEnd: PropTypes.number.isRequired,
    })
  ),
  activeCommentId: PropTypes.number,
  onLineClick: PropTypes.func.isRequired,
}
