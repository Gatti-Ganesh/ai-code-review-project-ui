import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadService } from '../services/uploadService'

export function useFileUpload() {
  const navigate = useNavigate()
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  const uploadFile = async (file) => {
    setUploading(true)
    setError(null)
    setProgress(0)
    try {
      const { sessionId } = await uploadService.uploadFile(file, setProgress)
      navigate(`/review/${sessionId}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const analyzeGitHub = async (repoUrl, branch) => {
    setUploading(true)
    setError(null)
    try {
      const { sessionId } = await uploadService.analyzeGitHub(repoUrl, branch)
      navigate(`/review/${sessionId}`)
    } catch (err) {
      setError(err.response?.data?.message || 'GitHub analysis failed.')
    } finally {
      setUploading(false)
    }
  }

  return { uploading, progress, error, uploadFile, analyzeGitHub }
}
