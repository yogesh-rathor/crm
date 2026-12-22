'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Phone,
  Plus,
  Search,
  Target,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react'
import { api, type LeadRecord } from '../../lib/api'
import { getUserRole, isUserRole, type UserRole } from '../../lib/demoAuth'
import { ThemeToggleButton } from '../components/ThemeToggle'

type Task = { id: string; title: string; status: string; due_date?: string | null }
type FollowUp = { id: string; company: string; contact: string; due_date: string; status: string; type?: string; notes?: string }
type Project = { id: string; name: string; status: string }
type ActivityTab = 'tasks' | 'meetings' | 'calls'
type ScheduledActivity = {
  id: string
  title: string
  detail: string
  date: string
  href: string
  type: ActivityTab
}
type UserInfo = { name?: string; email?: string; role?: UserRole }

function displayName(user: { name?: string; email?: string }, fallbackRole: string) {
  return user.name?.trim() || user.email?.split('@')[0]?.trim() || fallbackRole || 'there'
}

const cardClass = 'rounded-2xl border border-[#E6EAF0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] dark:border-[#27272A] dark:bg-[#111114]'
const tabLabels: Record<ActivityTab, string> = { tasks: 'Tasks', meetings: 'Meetings', calls: 'Calls' }
const weekdayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function isComplete(status: string) {
  return ['complete', 'completed', 'done', 'cancelled'].includes(status.toLowerCase())
}

function activityType(type?: string): ActivityTab | null {
  const normalized = type?.toLowerCase()
  if (normalized === 'meeting') return 'meetings'
  if (normalized === 'call') return 'calls'
  return null
}

function readStoredUser(): UserInfo {
  try {
    const stored = window.localStorage.getItem('user')
    return stored ? JSON.parse(stored) as UserInfo : {}
  } catch {
    return {}
  }
}

export default function DashboardPage() {
  const [role, setRole] = useState<UserRole>('pending')
  const [userName, setUserName] = useState('there')
  const [leads, setLeads] = useState<LeadRecord[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [followups, setFollowups] = useState<FollowUp[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [activeTab, setActiveTab] = useState<ActivityTab>('tasks')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      const sessionUser = readStoredUser()
      const sessionRole = getUserRole()
      if (active) {
        setRole(sessionRole)
        setUserName(displayName(sessionUser, sessionRole))
      }

      const identity = await api.get<{ name?: string; email?: string; role?: string }>('/auth/me').catch(() => null)
      const resolvedRole = identity && isUserRole(identity.role) ? identity.role : sessionRole
      if (active) {
        if (identity) setUserName(displayName(identity, resolvedRole))
        setRole(resolvedRole)
      }

      const safeGet = async <T,>(path: string): Promise<T[]> => {
        try {
          const result = await api.get<T[]>(path)
          return Array.isArray(result) ? result : []
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Some dashboard data could not be loaded.'
          if (active) setLoadError((current) => current || message)
          return []
        }
      }

      const tasksPromise = safeGet<Task>('/tasks')
      const leadsPromise = resolvedRole === 'owner' || resolvedRole === 'sales'
        ? safeGet<LeadRecord>('/leads')
        : Promise.resolve([])
      const followupsPromise = resolvedRole === 'owner' || resolvedRole === 'sales'
        ? safeGet<FollowUp>('/followups')
        : Promise.resolve([])
      const projectsPromise = resolvedRole === 'developer'
        ? safeGet<Project>('/projects')
        : Promise.resolve([])

      const [loadedLeads, loadedTasks, loadedFollowups, loadedProjects] = await Promise.all([
        leadsPromise,
        tasksPromise,
        followupsPromise,
        projectsPromise,
      ])
      if (active) {
        setLeads(loadedLeads)
        setTasks(loadedTasks)
        setFollowups(loadedFollowups)
        setProjects(loadedProjects)
        setLoading(false)
      }
    }

    void load()
    return () => { active = false }
  }, [])

  const todayKey = dateKey(new Date())
  const selectedKey = dateKey(selectedDate)
  const weekDates = useMemo(() => {
    const start = new Date(selectedDate)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start)
      day.setDate(start.getDate() + index)
      return day
    })
  }, [selectedDate])

  const overdueTaskCount = tasks.filter((task) =>
    Boolean(task.due_date) && task.due_date!.slice(0, 10) < todayKey && !isComplete(task.status),
  ).length
  const overdueFollowupCount = followups.filter((followup) =>
    followup.due_date.slice(0, 10) < todayKey && !isComplete(followup.status),
  ).length
  const overdueCount = overdueTaskCount + overdueFollowupCount

  const scheduledActivities = useMemo<ScheduledActivity[]>(() => [
    ...tasks.filter((task) => task.due_date && task.due_date.slice(0, 10) >= todayKey && !isComplete(task.status)).map((task) => ({
      id: `task-${task.id}`,
      title: task.title,
      detail: 'Task',
      date: task.due_date!.slice(0, 10),
      href: '/dashboard/tasks',
      type: 'tasks' as const,
    })),
    ...followups.filter((followup) => followup.due_date.slice(0, 10) >= todayKey && !isComplete(followup.status)).flatMap((followup) => {
      const type = activityType(followup.type)
      return type ? [{
        id: `followup-${followup.id}`,
        title: followup.company || followup.contact || 'Follow-up',
        detail: `${followup.type} · ${followup.contact}`,
        date: followup.due_date.slice(0, 10),
        href: '/dashboard/sales/follow-ups',
        type,
      }] : []
    }),
  ], [followups, tasks, todayKey])

  const selectedDayCounts = useMemo(() => ({
    tasks: scheduledActivities.filter((activity) => activity.type === 'tasks' && activity.date === selectedKey).length,
    meetings: scheduledActivities.filter((activity) => activity.type === 'meetings' && activity.date === selectedKey).length,
    calls: scheduledActivities.filter((activity) => activity.type === 'calls' && activity.date === selectedKey).length,
  }), [scheduledActivities, selectedKey])

  const selectedActivities = scheduledActivities
    .filter((activity) => activity.type === activeTab && activity.date === selectedKey)
    .filter((activity) => !searchQuery.trim() || `${activity.title} ${activity.detail}`.toLowerCase().includes(searchQuery.toLowerCase()))

  const quickActions = role === 'owner'
    ? [
      { label: 'New lead', href: '/dashboard/sales/leads/new' },
      { label: 'New task', href: '/dashboard/tasks/new' },
      { label: 'New project', href: '/dashboard/projects/new' },
      { label: 'New follow-up', href: '/dashboard/sales/follow-ups/new' },
    ]
    : role === 'sales'
      ? [
        { label: 'New lead', href: '/dashboard/sales/leads/new' },
        { label: 'New task', href: '/dashboard/tasks/new' },
        { label: 'New follow-up', href: '/dashboard/sales/follow-ups/new' },
      ]
      : role === 'developer'
        ? [{ label: 'New task', href: '/dashboard/tasks/new' }]
        : []

  const isPending = role === 'pending'
  const firstMetric = role === 'developer'
    ? { label: 'My Projects', value: projects.length, icon: Users, href: '/dashboard/projects' }
    : { label: 'My Leads', value: leads.length, icon: Target, href: '/dashboard/sales/leads' }
  const secondMetric = role === 'developer'
    ? { label: 'My Tasks', value: tasks.filter((task) => !isComplete(task.status)).length, icon: Wallet, href: '/dashboard/tasks' }
    : { label: 'My Deals', value: leads.filter((lead) => lead.status !== 'closed_lost').length, icon: Wallet, href: '/dashboard/sales/pipeline' }

  if (isPending && !loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] px-5 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-8">
        <h1 className="text-3xl font-bold">Home</h1>
        <section className={`${cardClass} mt-6 flex items-start gap-3`}>
          <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
          <div>
            <h2 className="font-semibold">Welcome! {userName}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">Your account is pending approval. Please contact the workspace owner to assign your role.</p>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] px-4 py-6 text-[#172033] dark:bg-[#09090B] dark:text-zinc-100 sm:px-7 sm:py-8 lg:px-10">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Home</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Your workspace at a glance</p>
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-[#E6EAF0] bg-white px-3 py-2 text-sm font-medium text-slate-700 dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-200 sm:flex">
            <Building2 className="h-4 w-4 text-[#2563EB]" />
            <span>Welcome! {userName}</span>
          </div>
        </div>
        <div className="relative flex items-center gap-2">
          {searchOpen && (
            <label className="absolute right-32 top-0 z-10 flex h-10 w-48 items-center gap-2 rounded-xl border border-[#D9E1EC] bg-white px-3 shadow-sm dark:border-[#27272A] dark:bg-[#111114] sm:static sm:w-56">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search activities" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:text-zinc-100" aria-label="Search activities" />
            </label>
          )}
          <button type="button" onClick={() => { setSearchOpen((open) => !open); if (searchOpen) setSearchQuery('') }} aria-label={searchOpen ? 'Close search' : 'Search'} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6EAF0] bg-white text-slate-600 transition hover:border-blue-200 hover:text-[#2563EB] dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-300">
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>
          <div className="relative">
            <button type="button" onClick={() => setQuickAddOpen((open) => !open)} aria-expanded={quickAddOpen} aria-label="Quick add" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm transition hover:bg-blue-700">
              <Plus className="h-5 w-5" />
            </button>
            {quickAddOpen && <div className="absolute right-0 top-12 z-20 w-48 rounded-xl border border-[#E6EAF0] bg-white p-1.5 shadow-lg dark:border-[#27272A] dark:bg-[#111114]">
              {quickActions.map((action) => <Link key={action.href} href={action.href} onClick={() => setQuickAddOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] dark:text-zinc-200 dark:hover:bg-[#1A1A1E]">{action.label}</Link>)}
            </div>}
          </div>
          <ThemeToggleButton className="h-10 w-10 rounded-xl" />
        </div>
      </header>

      <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#E6EAF0] bg-white px-3 py-2.5 text-sm font-medium text-slate-700 dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-200 sm:hidden">
        <Building2 className="h-4 w-4 text-[#2563EB]" />
        <span>Welcome! {userName}</span>
      </div>

      {loadError && <p role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Some data could not be loaded: {loadError}</p>}

      <section className="grid grid-cols-2 gap-3 sm:gap-4" aria-label="Personal summary">
        {[firstMetric, secondMetric].map((metric) => {
          const Icon = metric.icon
          return (
            <Link key={metric.label} href={metric.href} className={`${cardClass} min-h-32 transition hover:border-blue-200 hover:shadow-sm`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-600 dark:text-zinc-400">{metric.label}</span>
                <Icon className="h-5 w-5 shrink-0 text-[#2563EB]" strokeWidth={1.9} />
              </div>
              <p className="mt-4 text-3xl font-bold tabular-nums text-[#172033] dark:text-zinc-100">{loading ? '—' : metric.value}</p>
              {role !== 'developer' && metric.label === 'My Deals' && <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">Open and won opportunities</p>}
            </Link>
          )
        })}
      </section>

      <section className={`${cardClass} mt-4`}>
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#DC2626]">Overdue Activities</h2>
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold tabular-nums text-[#DC2626] dark:bg-red-950/50 dark:text-red-300">{loading ? '—' : overdueCount}</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-zinc-500">Needs attention</span>
        </header>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link href="/dashboard/tasks" className="flex flex-col items-center rounded-xl border border-[#EEF1F5] py-3 transition hover:border-red-200 dark:border-[#27272A] dark:hover:border-red-900">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <ClipboardList className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#DC2626] px-1.5 py-0.5 text-center text-[10px] font-bold text-white">{loading ? '—' : overdueTaskCount}</span>
            </span>
            <span className="mt-2 text-sm font-semibold">Tasks</span>
            <span className="text-xs text-slate-500 dark:text-zinc-500">View overdue</span>
          </Link>
          {(role === 'owner' || role === 'sales') ? <Link href="/dashboard/sales/follow-ups" className="flex flex-col items-center rounded-xl border border-[#EEF1F5] py-3 transition hover:border-red-200 dark:border-[#27272A] dark:hover:border-red-900">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Phone className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#DC2626] px-1.5 py-0.5 text-center text-[10px] font-bold text-white">{loading ? '—' : overdueFollowupCount}</span>
            </span>
            <span className="mt-2 text-sm font-semibold">Calls / Follow-ups</span>
            <span className="text-xs text-slate-500 dark:text-zinc-500">View overdue</span>
          </Link> : <div className="flex flex-col items-center rounded-xl border border-[#EEF1F5] py-3 dark:border-[#27272A]">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Phone className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#DC2626] px-1.5 py-0.5 text-center text-[10px] font-bold text-white">0</span>
            </span>
            <span className="mt-2 text-sm font-semibold">Calls / Follow-ups</span>
            <span className="text-xs text-slate-500 dark:text-zinc-500">Not available for this role</span>
          </div>}
        </div>
      </section>

      <section className={`${cardClass} mt-4`}>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold">Upcoming Activities</h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold tabular-nums text-[#2563EB] dark:bg-blue-950/50 dark:text-blue-300">{loading ? '—' : selectedDayCounts[activeTab]}</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
            <button type="button" aria-label="Previous week" onClick={() => setSelectedDate((current) => { const next = new Date(current); next.setDate(next.getDate() - 7); return next })} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-[#1A1A1E]"><ChevronLeft className="h-4 w-4" /></button>
            <span className="min-w-24 text-center">{selectedDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
            <button type="button" aria-label="Next week" onClick={() => setSelectedDate((current) => { const next = new Date(current); next.setDate(next.getDate() + 7); return next })} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-[#1A1A1E]"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </header>

        <div className="mt-4 grid grid-cols-7 gap-1">
          {weekDates.map((date, index) => {
            const key = dateKey(date)
            const active = key === selectedKey
            const isToday = key === todayKey
            return (
              <button key={key} type="button" onClick={() => setSelectedDate(date)} aria-pressed={active} aria-label={date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} className="flex flex-col items-center gap-1.5 py-1">
                <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">{weekdayLabels[index]}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold tabular-nums transition ${active ? 'bg-[#2563EB] text-white shadow-sm' : isToday ? 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-900' : 'text-slate-700 hover:bg-blue-50 dark:text-zinc-300 dark:hover:bg-blue-950/40'}`}>{date.getDate()}</span>
              </button>
            )
          })}
        </div>

        <div role="tablist" aria-label="Activity type" className="mt-4 flex border-b border-[#E9EDF3] dark:border-[#27272A]">
          {(['tasks', 'meetings', 'calls'] as ActivityTab[]).map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={`flex-1 border-b-2 px-2 pb-3 text-sm font-semibold transition-colors ${activeTab === tab ? 'border-[#2563EB] text-[#2563EB] dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'}`}>
              {tabLabels[tab]} <span className={`ml-1 text-xs ${activeTab === tab ? 'text-[#2563EB] dark:text-blue-400' : 'text-slate-400 dark:text-zinc-500'}`}>{loading ? '—' : selectedDayCounts[tab]}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-zinc-400">Loading activities…</p>
        ) : selectedActivities.length ? (
          <ul className="divide-y divide-[#EEF1F5] dark:divide-[#27272A]">
            {selectedActivities.map((activity) => {
              const Icon = activity.type === 'tasks' ? CheckCircle2 : activity.type === 'meetings' ? Video : Phone
              return <li key={activity.id}>
                <Link href={activity.href} className="flex items-center gap-3 py-3 hover:text-[#2563EB] dark:hover:text-blue-300">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#2563EB] dark:bg-blue-950/40 dark:text-blue-300"><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{activity.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-zinc-400">{activity.detail}</span>
                  </span>
                  <time className="shrink-0 text-xs text-slate-500 dark:text-zinc-400">{new Date(`${activity.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time>
                </Link>
              </li>
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-50 text-slate-400 dark:bg-[#1A1A1E] dark:text-zinc-500">
              {activeTab === 'tasks' ? <CalendarDays className="h-5 w-5" /> : activeTab === 'meetings' ? <Video className="h-5 w-5" /> : <Phone className="h-5 w-5" />}
            </span>
            <p className="mt-3 text-sm font-semibold">Nothing scheduled</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{searchQuery ? 'Try another search.' : `No ${tabLabels[activeTab].toLowerCase()} for this day.`}</p>
            {activeTab === 'tasks' && <Link href="/dashboard/tasks/new" className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-300">Create a task</Link>}
            {activeTab !== 'tasks' && (role === 'owner' || role === 'sales') && <Link href="/dashboard/sales/follow-ups/new" className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-300">Schedule a follow-up</Link>}
          </div>
        )}
      </section>

      {role === 'developer' && <p className="mt-4 text-center text-xs text-slate-500 dark:text-zinc-500">{projects.length} assigned projects · {tasks.length} tasks</p>}
    </div>
  )
}
