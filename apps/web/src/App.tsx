import { useEffect } from 'react'
import { useUIStore } from '@/stores/ui-store'
import { useAuthStore } from '@/stores/auth-store'
import { AppRoutes } from './routes'
import { Toaster } from 'sonner'
import { ErrorModal } from '@/components/ui/error-modal'
import { api } from '@/lib/api'
import type { User } from '@/types'
import { useImpersonateDetection } from '@/hooks/use-impersonate-detection'

function App() {
  const theme = useUIStore((state) => state.theme)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const setUser = useAuthStore((state) => state.setUser)

  useImpersonateDetection()

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      root.classList.add(systemTheme)
    } else {
      root.classList.add(theme)
    }
  }, [theme])

  useEffect(() => {
    if (!isAuthenticated) return

    const loadUserData = async () => {
      try {
        const userResponse = await api.get<User>('/auth/me')
        setUser(userResponse.data)
      } catch (_error) {
      }
    }

    loadUserData()
  }, [isAuthenticated, setUser])

  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          unstyled: true,
          classNames: {
            toast: 'w-full max-w-[380px]',
          },
        }}
        gap={12}
      />
      <ErrorModal />
    </>
  )
}

export default App
