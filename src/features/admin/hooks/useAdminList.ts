import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/services/api/apiClient'
import { useAdminAuthStore } from '@/store/adminAuthStore'

export function useAdminList<T>(queryKey: string, endpoint: string) {
  const isAuthenticated = useAdminAuthStore((state) => state.isAuthenticated)

  return useQuery({
    queryKey: ['admin', queryKey],
    queryFn: async () => {
      const response = await apiClient.get<T[]>(endpoint)
      if (!Array.isArray(response.data)) {
        throw new Error(`Invalid list response from ${endpoint}`)
      }
      return response.data
    },
    enabled: isAuthenticated,
  })
}
