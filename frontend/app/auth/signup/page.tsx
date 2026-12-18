'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
        name,
        email,
        password,
      })

      router.push('/auth/login?message=Account created successfully. Please sign in.')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Signup failed. Please try again.')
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
            <h2 className="text-2xl font-bold">Create your account</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Get started with StudioCRM today
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-2" htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] text-zinc-900 dark:text-zinc-100 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-2" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] text-zinc-900 dark:text-zinc-100 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                placeholder="you@example.com"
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
                placeholder="••••••••"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-2" htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] text-zinc-900 dark:text-zinc-100 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-[#2563eb] hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
