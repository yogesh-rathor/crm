'use client'

import { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '../../lib/demoAuth'

// Client-side auth guard for all /dashboard/* routes.
export default function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/auth/login')
      return
    }
    setReady(true)
  }, [router])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#09090B]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#2563eb] dark:border-[#27272A]" />
      </div>
    )
  }

  return <>{children}</>
}
