import api from './api'

export const uploadService = {
  uploadFile: (file, onUploadProgress) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/api/v1/upload/file', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onUploadProgress && e.total) {
          onUploadProgress(Math.round((e.loaded / e.total) * 100))
        }
      },
    }).then(r => r.data)
  },

  analyzeGitHub: (repoUrl, branch = 'main') =>
    api.post('/api/v1/github/analyze', { repoUrl, branch }).then(r => r.data),
}
