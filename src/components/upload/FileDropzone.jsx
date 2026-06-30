import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import PropTypes from 'prop-types'
import { Upload, FileCode } from 'lucide-react'

const EXT_TO_LANG = {
  java: 'java',
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  go: 'go',
  cs: 'csharp',
  rb: 'ruby',
  php: 'php',
}

const LANG_COLORS = {
  java: 'text-orange-500',
  javascript: 'text-yellow-400',
  typescript: 'text-blue-400',
  python: 'text-green-400',
  go: 'text-cyan-400',
  csharp: 'text-purple-400',
  ruby: 'text-red-400',
  php: 'text-indigo-400',
}

function getLanguage(filename) {
  const ext = filename.split('.').pop().toLowerCase()
  return EXT_TO_LANG[ext] ?? 'unknown'
}

function formatSize(bytes) {
  return (bytes / 1024).toFixed(1) + ' KB'
}

/**
 * Drag-and-drop zone for code files. Calls onUpload immediately on drop.
 * Displays upload progress, file info, and error states.
 *
 * @param {{ onUpload: Function, uploading: boolean, progress: number, error: string|null }} props
 */
export default function FileDropzone({ onUpload, uploading, progress, error }) {
  const [selectedFile, setSelectedFile] = useState(null)

  const onDrop = useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (!file) return
      setSelectedFile(file)
      onUpload(file)
    },
    [onUpload]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.java', '.js', '.ts', '.py', '.go', '.cs', '.rb', '.php'] },
    multiple: false,
    disabled: uploading,
  })

  const lang = selectedFile ? getLanguage(selectedFile.name) : null
  const langColor = lang ? (LANG_COLORS[lang] ?? 'text-gray-400') : 'text-gray-400'

  const borderClass = isDragActive
    ? 'border-blue-500 bg-blue-500/10'
    : 'border-gray-700 hover:border-gray-500'

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed ${borderClass} rounded-xl p-10 text-center bg-gray-900/50 transition-colors cursor-pointer`}
    >
      <input {...getInputProps()} />

      {error ? (
        <div className="flex flex-col items-center gap-2 text-red-400">
          <FileCode className="w-8 h-8 text-red-500" />
          <p className="text-sm font-medium">Upload failed</p>
          <p className="text-sm">{error}</p>
          <p className="text-xs text-gray-500 mt-1">Click or drop to try again</p>
        </div>
      ) : uploading ? (
        <div className="space-y-3 max-w-xs mx-auto">
          <p className="text-sm text-gray-400 truncate">
            Uploading {selectedFile?.name ?? 'file'}…
          </p>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500">{progress}%</p>
        </div>
      ) : selectedFile ? (
        <div className="flex flex-col items-center gap-2">
          <FileCode className={`w-8 h-8 ${langColor}`} />
          <p className="text-sm text-gray-200 font-medium">{selectedFile.name}</p>
          <p className="text-xs text-gray-500">{formatSize(selectedFile.size)}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Upload className="w-8 h-8" />
          <div>
            <p className="text-sm text-gray-300 font-medium">
              {isDragActive ? 'Drop your file here' : 'Drag & drop a code file'}
            </p>
            <p className="text-xs mt-1">.java .js .ts .py .go .cs .rb .php</p>
          </div>
          {!isDragActive && (
            <p className="text-xs text-blue-400">or click to browse</p>
          )}
        </div>
      )}
    </div>
  )
}

FileDropzone.propTypes = {
  onUpload: PropTypes.func.isRequired,
  uploading: PropTypes.bool.isRequired,
  progress: PropTypes.number.isRequired,
  error: PropTypes.string,
}
