import { useState } from 'react'
import { useFileUpload } from '../../hooks/useFileUpload'
import FileDropzone from './FileDropzone'
import GitHubUrlInput from './GitHubUrlInput'

const TABS = [
  { id: 'file', label: 'Upload File' },
  { id: 'github', label: 'GitHub URL' },
]

/**
 * Tabbed upload panel. Owns upload state internally via useFileUpload.
 * Switches between file drop zone and GitHub URL form.
 */
export default function UploadPanel() {
  const [activeTab, setActiveTab] = useState('file')
  const { uploading, progress, error, uploadFile, analyzeGitHub } = useFileUpload()

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <div className="flex border-b border-gray-800 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 pr-6 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'border-b-2 border-blue-500 text-white'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'file' ? (
        <FileDropzone
          onUpload={uploadFile}
          uploading={uploading}
          progress={progress}
          error={error}
        />
      ) : (
        <GitHubUrlInput
          onSubmit={analyzeGitHub}
          uploading={uploading}
          error={error}
        />
      )}
    </div>
  )
}
