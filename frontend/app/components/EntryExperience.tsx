'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { isUserRole, saveAuthSession } from '../../lib/demoAuth'
import { API_URL } from '../../lib/api'

type AuthTab = 'signin' | 'signup'

const ACCOUNT_CREATED_MESSAGE = 'Account created successfully. Please sign in.'
const SERVER_UNREACHABLE_MESSAGE = 'Unable to reach the server. Please check your internet connection or try again.'

export default function EntryExperience() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [tab, setTab] = useState<AuthTab>(searchParams.get('tab') === 'signup' ? 'signup' : 'signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(searchParams.get('message') || '')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (window.localStorage.getItem('auth_token')) router.replace('/dashboard')
  }, [router])

  const selectTab = (nextTab: AuthTab) => {
    setTab(nextTab)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (tab === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      if (tab === 'signup') {
        const response = await fetch(`${API_URL}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          setError(typeof data.detail === 'string' ? data.detail : 'Unable to create your account. Please try again.')
          return
        }
        router.replace(`/?message=${encodeURIComponent(ACCOUNT_CREATED_MESSAGE)}`)
        setTab('signin')
        setSuccess(ACCOUNT_CREATED_MESSAGE)
        return
      }

      const query = new URLSearchParams({ email: email.trim(), password }).toString()
      const response = await fetch(`${API_URL}/auth/login?${query}`, { method: 'POST' })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((item: { msg?: string }) => item.msg || '').filter(Boolean).join(', ')
          : typeof data.detail === 'string' ? data.detail : ''
        setError(detail || data.message || 'Invalid email or password.')
        return
      }

      const user = data.user
      const token = data.access_token || data.token
      if (!token || !user || !isUserRole(user.role)) {
        setError('The server did not return a valid sign-in session and workspace role.')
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

      setSuccess('Signed in successfully. Taking you to your workspace…')
      window.setTimeout(() => router.replace('/dashboard'), 700)
    } catch {
      setError(SERVER_UNREACHABLE_MESSAGE)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-zinc-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-56 h-[36rem] w-[36rem] rounded-full bg-blue-200/50 blur-3xl dark:bg-blue-950/30" />
        <div className="absolute -bottom-64 right-0 h-[34rem] w-[34rem] rounded-full bg-indigo-100/70 blur-3xl dark:bg-indigo-950/20" />
      </div>

      <main className="relative mx-auto grid min-h-screen w-full max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:px-12 lg:py-12">
        <section className="mx-auto w-full max-w-2xl">
          <a href="/" className="inline-flex items-center gap-3" aria-label="StudioCRM home">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7l9-4 9 4-9 4-9-4zM3 12l9 4 9-4M3 17l9 4 9-4" />
              </svg>
            </span>
            <span className="text-xl font-bold tracking-tight">StudioCRM</span>
          </a>

          <div className="mt-12 sm:mt-16">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">The agency workspace</p>
            <h1 className="mt-4 max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              From first conversation to final delivery.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600 dark:text-zinc-400">
              Keep your studio’s sales, delivery, and finances moving together—with one clear view of every client relationship.
            </p>
          </div>

          <ol className="mt-10 space-y-5">
            {[
              ['01', 'Capture Leads', 'Keep follow-ups and opportunities from slipping through the cracks.'],
              ['02', 'Assign Devs & Track Delivery', 'Connect the right people to projects and see progress as it happens.'],
              ['03', 'Manage Payments', 'Track budgets, expenses, and payments across currencies.'],
            ].map(([number, title, description]) => (
              <li key={number} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-white/80 text-xs font-bold text-blue-700 dark:border-blue-900 dark:bg-[#111114]/80 dark:text-blue-300">{number}</span>
                <div>
                  <h2 className="font-semibold">{title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-zinc-400">{description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-9 flex max-w-xl flex-wrap gap-2.5">
            {['Auto IDs', 'Multi-Currency', 'RBAC Teams', 'Live Analytics'].map((capability) => (
              <span key={capability} className="rounded-full border border-slate-200 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm dark:border-[#27272A] dark:bg-[#111114]/75 dark:text-zinc-300">{capability}</span>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-8 dark:border-[#27272A] dark:bg-[#111114]/90 dark:shadow-black/20">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">{tab === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                {tab === 'signin' ? 'Sign in to pick up where your team left off.' : 'Set up your StudioCRM workspace account.'}
              </p>
            </div>

            <div role="tablist" aria-label="Account access" className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-[#09090B]">
              <button type="button" role="tab" aria-selected={tab === 'signin'} onClick={() => selectTab('signin')} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${tab === 'signin' ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#27272A] dark:text-white' : 'text-slate-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'}`}>Sign In</button>
              <button type="button" role="tab" aria-selected={tab === 'signup'} onClick={() => selectTab('signup')} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${tab === 'signup' ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#27272A] dark:text-white' : 'text-slate-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'}`}>Create Account</button>
            </div>

            {success && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">{success}</p>}
            {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'signup' && <label className="block text-sm font-medium" htmlFor="entry-name">Full name
                <input id="entry-name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm text-zinc-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100" placeholder="Your name" required />
              </label>}
              <label className="block text-sm font-medium" htmlFor="entry-email">Work email
                <input id="entry-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm text-zinc-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100" placeholder="you@studio.com" required />
              </label>
              <label className="block text-sm font-medium" htmlFor="entry-password">Password
                <input id="entry-password" type="password" autoComplete={tab === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm text-zinc-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100" placeholder="Enter your password" required />
              </label>
              {tab === 'signup' && <label className="block text-sm font-medium" htmlFor="entry-confirm-password">Confirm password
                <input id="entry-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm text-zinc-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100" placeholder="Re-enter your password" required />
              </label>}
              <button type="submit" disabled={loading} className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-[#111114]">
                {loading ? (tab === 'signin' ? 'Signing in…' : 'Creating account…') : (tab === 'signin' ? 'Sign In' : 'Create Account')}
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-5 text-slate-500 dark:text-zinc-500">
              Your workspace access is managed by your StudioCRM owner.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
