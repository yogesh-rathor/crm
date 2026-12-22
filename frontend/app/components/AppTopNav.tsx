'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ChevronDown, LogOut, Plus, Search } from 'lucide-react'
import { clearAuthSession, canAccessPath, getUserRole, type UserRole } from '../../lib/demoAuth'
import { ThemeToggleButton } from './ThemeToggle'

const quickCreate = [
  { label: 'New Lead', href: '/dashboard/sales/leads/new' },
  { label: 'New Client', href: '/dashboard/clients/new' },
  { label: 'New Project', href: '/dashboard/projects/new' },
  { label: 'New Task', href: '/dashboard/tasks/new' },
  { label: 'New Payment', href: '/dashboard/payments/new' },
]

export default function AppTopNav({ collapsed }: { collapsed: boolean }) {
  const router = useRouter()
  const [role, setRole] = useState<UserRole>('pending')
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    setRole(getUserRole())
  }, [])

  const visibleCreate = quickCreate.filter(({ href }) => canAccessPath(role, href))

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = search.trim()
    if (query) router.push(`/dashboard/search?q=${encodeURIComponent(query)}`)
  }

  const signOut = () => {
    clearAuthSession()
    router.replace('/auth/login')
  }

  return (
    <header className={`fixed right-0 top-0 z-30 hidden h-14 border-b border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur transition-[left] duration-200 dark:border-[#27272A] dark:bg-[#111114]/95 dark:text-zinc-200 md:block ${collapsed ? 'left-[68px]' : 'left-[220px]'}`}>
      <div className="flex h-full items-center justify-end gap-3 px-5">
        <form onSubmit={submitSearch} role="search" className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" strokeWidth={1.8} />
          <input
            type="search"
            aria-label="Search StudioCRM"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search CRM"
            className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-[#09090B]"
          />
        </form>

        <div className="relative">
          <button
            type="button"
            onClick={() => setCreateOpen((open) => !open)}
            aria-expanded={createOpen}
            aria-label="Quick create"
            className="flex h-9 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          {createOpen && (
            <div className="absolute right-0 top-11 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-100">
              {visibleCreate.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setCreateOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm transition hover:bg-slate-100 dark:hover:bg-[#27272A]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <ThemeToggleButton />
        <button
          type="button"
          onClick={signOut}
          aria-label="Sign out"
          title="Sign out"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-slate-500 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:border-[#3F3F46] dark:hover:bg-[#27272A] dark:hover:text-white"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </header>
  )
}
