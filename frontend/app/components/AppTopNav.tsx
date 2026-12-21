'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import {
  BarChart3,
  Banknote,
  CheckSquare,
  ChevronDown,
  Code2,
  Home,
  LogOut,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { clearAuthSession, canAccessPath, getUserRole, type UserRole } from '../../lib/demoAuth'
import { ThemeToggleButton } from './ThemeToggle'

const modules = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Leads', href: '/dashboard/sales/leads', icon: ShoppingBag },
  { label: 'Clients', href: '/dashboard/clients', icon: Users },
  { label: 'Projects', href: '/dashboard/projects', icon: CheckSquare },
  { label: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { label: 'Developers', href: '/dashboard/developers', icon: Code2 },
  { label: 'Payments', href: '/dashboard/payments', icon: Banknote },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

const quickCreate = [
  { label: 'New Lead', href: '/dashboard/sales/leads/new' },
  { label: 'New Client', href: '/dashboard/clients/new' },
  { label: 'New Project', href: '/dashboard/projects/new' },
  { label: 'New Task', href: '/dashboard/tasks/new' },
  { label: 'New Payment', href: '/dashboard/payments/new' },
]

export default function AppTopNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [role, setRole] = useState<UserRole>('pending')
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    setRole(getUserRole())
  }, [])

  const visibleModules = modules.filter(({ href }) => canAccessPath(role, href))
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
    <header className="sticky top-0 z-30 hidden h-16 border-b border-slate-700 bg-[#1E293B] text-white shadow-sm md:block">
      <div className="flex h-full items-center gap-5 px-5">
        <Link href="/dashboard" className="shrink-0 text-lg font-bold tracking-tight">
          Studio<span className="text-blue-400">CRM</span>
        </Link>
        <nav aria-label="Main navigation" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {visibleModules.map(({ label, href, icon: Icon }) => {
            const active = href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
            return (
              <Link
                key={href}
                href={href}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  active ? 'bg-[#172554] text-white' : 'text-slate-200 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <form onSubmit={submitSearch} role="search" className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Search StudioCRM"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search CRM"
              className="h-9 w-36 rounded-lg border border-slate-600 bg-slate-800 pl-8 pr-2 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
            />
          </form>
          <div className="relative">
            <button
              type="button"
              onClick={() => setCreateOpen((open) => !open)}
              aria-expanded={createOpen}
              aria-label="Quick create"
              className="flex h-9 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {createOpen && (
              <div className="absolute right-0 top-11 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-100">
                {visibleCreate.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setCreateOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-[#27272A]">
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <ThemeToggleButton className="!border-slate-600 !bg-slate-800 !text-white hover:!border-slate-500 hover:!text-white dark:!border-slate-600 dark:!bg-slate-800 dark:!text-white" />
          <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
