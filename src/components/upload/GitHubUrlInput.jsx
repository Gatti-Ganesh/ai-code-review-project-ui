import { useState } from 'react'
import PropTypes from 'prop-types'
import { Github, Loader2 } from 'lucide-react'

const GITHUB_REGEX = /^https:\/\/github\.com\/[\w-]+\/[\w-]+$/

const inputClass =
  'bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-sm w-full ' +
  'text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
  'disabled:opacity-50'

/**
 * GitHub repository URL + branch input. Validates URL client-side before calling onSubmit.
 *
 * @param {{ onSubmit: Function, uploading: boolean, error: string|null }} props
 */
export default function GitHubUrlInput({ onSubmit, uploading, error }) {
  const [repoUrl, setRepoUrl] = useState('')
  const [branch, setBranch] = useState('main')
  const [validationError, setValidationError] = useState(null)

  function handleSubmit(e) {
    e.preventDefault()
    if (!GITHUB_REGEX.test(repoUrl.trim())) {
      setValidationError(
        'Enter a valid GitHub URL: https://github.com/owner/repo'
      )
      return
    }
    setValidationError(null)
    onSubmit(repoUrl.trim(), branch.trim() || 'main')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-gray-400 mb-1.5" htmlFor="repo-url">
          GitHub Repository URL
        </label>
        <input
          id="repo-url"
          type="text"
          value={repoUrl}
          onChange={(e) => {
            setRepoUrl(e.target.value)
            setValidationError(null)
          }}
          placeholder="https://github.com/owner/repo"
          className={inputClass}
          disabled={uploading}
          autoComplete="off"
          spellCheck={false}
        />
        {validationError && (
          <p className="text-red-400 text-sm mt-1.5">{validationError}</p>
        )}
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-400/10 rounded p-3">{error}</div>
      )}

      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-400 shrink-0" htmlFor="branch">
          Branch
        </label>
        <input
          id="branch"
          type="text"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-sm w-32 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          disabled={uploading}
          spellCheck={false}
        />
        <button
          type="submit"
          disabled={uploading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-5 py-3 rounded-lg text-sm font-medium text-white transition-colors"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Github className="w-4 h-4" />
          )}
          Analyze
        </button>
      </div>
    </form>
  )
}

GitHubUrlInput.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  uploading: PropTypes.bool.isRequired,
  error: PropTypes.string,
}
