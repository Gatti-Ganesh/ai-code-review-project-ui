import api from './api'

export const reviewService = {
  getReviews: (page = 0, size = 10) =>
    api.get('/api/v1/reviews', { params: { page, size } }).then(r => r.data),

  getReview: (sessionId) =>
    api.get(`/api/v1/reviews/${sessionId}`).then(r => r.data),

  /**
   * Fetches raw file content separately.
   * Used when the session response omits the content field for bandwidth reasons.
   * Backend endpoint: GET /api/v1/reviews/:sessionId/files/:fileId/content
   * Expected response: string (plain text) or { content: string }
   */
  getFileContent: (sessionId, fileId) =>
    api.get(`/api/v1/reviews/${sessionId}/files/${fileId}/content`).then(r => r.data),

  deleteReview: (sessionId) =>
    api.delete(`/api/v1/reviews/${sessionId}`),
}
