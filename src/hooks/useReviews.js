import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewService } from '../services/reviewService'

export function useReviews(page = 0) {
  return useQuery({
    queryKey: ['reviews', page],
    queryFn: () => reviewService.getReviews(page),
    staleTime: 30_000,
  })
}

export function useReview(sessionId) {
  return useQuery({
    queryKey: ['review', sessionId],
    queryFn: () => reviewService.getReview(sessionId),
    enabled: !!sessionId,
    staleTime: 10_000,
    refetchInterval: (query) => {
      return query.state.data?.status === 'IN_PROGRESS' ? 3000 : false
    },
  })
}

export function useFileContent(sessionId, fileId) {
  return useQuery({
    queryKey: ['fileContent', sessionId, fileId],
    queryFn: () => reviewService.getFileContent(sessionId, fileId),
    enabled: !!sessionId && !!fileId,
    staleTime: Infinity,
  })
}

export function useDeleteReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (sessionId) => reviewService.deleteReview(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
  })
}
