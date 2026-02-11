import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { api } from '@/lib/api'
import type { User, LoginDto, SignupDto, AuthResponse, SignupResponse, AxiosErrorWithResponse } from '@/types'
import { toast } from '@/lib/toast'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isImpersonating: boolean
  impersonateSessionId: string | null
  impersonateExpiresAt: Date | null
  impersonatedUserName: string | null
  setAuth: (user: User, accessToken: string, refreshToken: string) => void
  clearAuth: () => void
  login: (data: LoginDto) => Promise<void>
  signup: (data: SignupDto) => Promise<SignupResponse | undefined>
  logout: () => void
  setUser: (user: User) => void
  setToken: (accessToken: string, refreshToken: string) => void
  setImpersonation: (sessionId: string, expiresAt: Date, userName: string, accessToken: string) => void
  clearImpersonation: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isImpersonating: false,
      impersonateSessionId: null,
      impersonateExpiresAt: null,
      impersonatedUserName: null,

      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),

      clearAuth: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),

      login: async (data: LoginDto) => {
        try {
          const response = await api.post<AuthResponse>('/auth/signin', data)
          const { user, accessToken, refreshToken } = response.data
          set({ user, accessToken, refreshToken, isAuthenticated: true })
        } catch (error: unknown) {
          const apiError = error as AxiosErrorWithResponse
          if (apiError.response?.data?.errorCode === 'EMAIL_NOT_VERIFIED') {
            throw error
          }
          const message = apiError.response?.data?.message || apiError.message || 'Erro ao fazer login'
          toast.error(message)
          throw error
        }
      },

      signup: async (data: SignupDto): Promise<SignupResponse | undefined> => {
        try {
          const response = await api.post<SignupResponse>('/auth/signup', data)
          const result = response.data

          if (result.accessToken && result.refreshToken) {
            const user: User = {
              id: result.user.id,
              email: result.user.email,
              fullName: result.user.fullName,
              accountId: '',
              emailVerified: true,
            }
            set({
              user,
              accessToken: result.accessToken,
              refreshToken: result.refreshToken,
              isAuthenticated: true,
            })
          }

          return result
        } catch (error: unknown) {
          const apiError = error as AxiosErrorWithResponse
          const message = apiError.response?.data?.message || apiError.message || 'Erro ao criar conta'
          toast.error(message)
          throw error
        }
      },

      logout: () => {
        try {
          api.post('/auth/logout').catch(() => {})
        } catch {}
        get().clearAuth()
        toast.success('Logout realizado com sucesso!')
      },

      setUser: (user) => set({ user }),

      setToken: (accessToken, refreshToken) => set({ accessToken, refreshToken }),

      setImpersonation: (sessionId, expiresAt, userName, accessToken) =>
        set({
          isImpersonating: true,
          impersonateSessionId: sessionId,
          impersonateExpiresAt: expiresAt,
          impersonatedUserName: userName,
          accessToken,
          isAuthenticated: true,
        }),

      clearImpersonation: () =>
        set({
          isImpersonating: false,
          impersonateSessionId: null,
          impersonateExpiresAt: null,
          impersonatedUserName: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          user: null,
        }),
    }),
    {
      name: 'fnd-quicklaunch-auth-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        isImpersonating: state.isImpersonating,
        impersonateSessionId: state.impersonateSessionId,
        impersonateExpiresAt: state.impersonateExpiresAt,
        impersonatedUserName: state.impersonatedUserName,
      }),
    }
  )
)
