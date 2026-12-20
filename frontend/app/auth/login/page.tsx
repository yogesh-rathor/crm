'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { isUserRole, saveAuthSession } from '../../../lib/demoAuth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(searchParams.get('message') || '')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const query = new URLSearchParams({
        email: email.trim(),
        password,
      }).toString()

      const res = await fetch(`${API_URL}/auth/login?${query}`, {
        method: 'POST',
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const errMsg = Array.isArray(data.detail)
          ? data.detail.map((item: any) => item.msg || JSON.stringify(item)).join(', ')
          : typeof data.detail === 'string'
            ? data.detail
            : data.message || 'Invalid email or password'
        setError(errMsg)
        return
      }

      const token = data.access_token || data.token
      const user = data.user
      if (!token || !user || !isUserRole(user.role)) {
        setError('The backend did not return a valid sign-in session and workspace role.')
        return
      }

      const saved = saveAuthSession(token, {
        email: user.email || email.trim(),
        name: user.name || '',
        role: user.role,
      })
      if (!saved) {
        setError('Unable to save your sign-in session. Check browser storage and try again.')
        return
      }

      setSuccess('Login successful! Redirecting to dashboard...')
      setTimeout(() => {
        router.replace('/dashboard')
      }, 600)
    } catch {
      setError('Unable to reach the server. Please check your internet connection or try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center relative overflow-hidden px-12">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(600px circle at 30% 20%, rgba(37,99,235,0.15), transparent 60%)',
          }}
        />
        <div className="relative z-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#2563eb] flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7l9-4 9 4-9 4-9-4z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9 4 9-4M3 17l9 4 9-4" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">StudioCRM</h1>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
            The professional CRM for app development agencies. Manage leads,
            clients, and projects — all in one place.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-2xl p-8 space-y-6 transition-colors">
          <div>
            <h2 className="text-2xl font-bold">Welcome back</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Sign in to your StudioCRM account
            </p>
          </div>

          {success && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 rounded-lg text-emerald-700 dark:text-emerald-400 text-sm">
              {success}
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-2" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] text-zinc-900 dark:text-zinc-100 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-2" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] text-zinc-900 dark:text-zinc-100 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
            Don't have an account?{' '}
            <Link href="/auth/signup" className="text-[#2563eb] hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-[#09090B]" />}>
      <LoginForm />
    </Suspense>
  )
}
