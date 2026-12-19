'use client'

import { ReactNode, useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { canAccessPath, clearAuthSession, getAuthToken, isUserRole, saveAuthSession } from '../../lib/demoAuth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Client-side auth guard for all /dashboard/* routes.
export default function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [authorizedPath, setAuthorizedPath] = useState<string | null>(null)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    setAuthorizedPath(null)
    setAuthError('')
    const token = getAuthToken()
    if (!token) {
      router.replace('/auth/login')
      return
    }

    fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          if (response.status === 401) {
            clearAuthSession()
            router.replace('/auth/login')
          }
          throw new Error(typeof data.detail === 'string' ? data.detail : 'Unable to verify your workspace role.')
        }
        if (!isUserRole(data.role)) throw new Error('The backend returned an invalid workspace role.')
        const user = window.localStorage.getItem('user')
        let profile: { email?: string; name?: string } = {}
        if (user) {
          try {
            profile = JSON.parse(user) as { email?: string; name?: string }
          } catch {
            profile = {}
          }
        }
        if (!saveAuthSession(token, { email: data.email || profile.email || '', name: data.name || profile.name || '', role: data.role })) {
          throw new Error('Unable to update your sign-in session in browser storage.')
        }
        if (!canAccessPath(data.role, pathname)) {
          router.replace('/dashboard')
          return
        }
        setAuthorizedPath(pathname)
      })
      .catch((error: Error) => setAuthError(error.message))
  }, [pathname, router])

  if (authorizedPath !== pathname) {
    if (authError) {
      return <div role="alert" className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-center text-sm text-red-700 dark:bg-[#09090B] dark:text-red-400">{authError}</div>
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#09090B]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#2563eb] dark:border-[#27272A]" />
      </div>
    )
  }

  return <>{children}</>
}
