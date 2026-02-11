import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export interface AuthConfig {
  publicSignupEnabled: boolean
  signupDisabledMessage: string
}

export function useAuthConfig() {
  return useQuery({
    queryKey: ['auth-config'],
    queryFn: () => api.get<AuthConfig>('/auth/config').then((response) => response.data),
    staleTime: 60_000,
  })
}
