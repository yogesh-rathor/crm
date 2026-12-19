'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  IndianRupee,
  TrendingUp,
  Users,
} from 'lucide-react'
import { api } from '../../lib/api'
import { getUserRole, type UserRole } from '../../lib/demoAuth'

type Client = { id: string }
type Project = { id: string; status: string; progress?: number }
type Lead = { id: string; deal_value: number; next_followup?: string; company?: string }
type Task = { id: string; title: string; status: string; due_date?: string }
type FollowUp = { id: string; company: string; contact: string; due_date: string; status: string }
type Payment = { amount: number }
type Metric = { label: string; value: string; href: string; icon: typeof Users; accent: string }

export default function DashboardPage() {
  const [role, setRole] = useState<UserRole>('pending')
  const [metrics, setMetrics] = useState<Metric[]>([])
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const activeRole = getUserRole()
    setRole(activeRole)

    const loadDashboard = async () => {
      try {
        if (activeRole === 'owner') {
          const [clients, projects, leads, payments, followups] = await Promise.all([
            api.get<Client[]>('/clients'),
            api.get<Project[]>('/projects'),
            api.get<Lead[]>('/leads'),
            api.get<Payment[]>('/payments'),
            api.get<FollowUp[]>('/followups'),
          ])
          const revenue = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
          setMetrics([
            { label: 'Recorded Payments', value: `$${revenue.toLocaleString()}`, href: '/dashboard/payments', icon: IndianRupee, accent: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Clients', value: String(clients.length), href: '/dashboard/clients', icon: Users, accent: 'text-blue-600 dark:text-blue-400' },
            { label: 'Projects', value: String(projects.length), href: '/dashboard/projects', icon: ClipboardList, accent: 'text-blue-600 dark:text-blue-400' },
            { label: 'Sales Leads', value: String(leads.length), href: '/dashboard/sales/leads', icon: TrendingUp, accent: 'text-amber-600 dark:text-amber-400' },
          ])
          setFollowUps(followups)
        } else if (activeRole === 'sales') {
          const [clients, leads, loadedTasks, followups] = await Promise.all([
            api.get<Client[]>('/clients'),
            api.get<Lead[]>('/leads'),
            api.get<Task[]>('/tasks'),
            api.get<FollowUp[]>('/followups'),
          ])
          const pipelineValue = leads.reduce((sum, lead) => sum + Number(lead.deal_value || 0), 0)
          setMetrics([
            { label: 'Sales Pipeline', value: `$${pipelineValue.toLocaleString()}`, href: '/dashboard/sales/pipeline', icon: TrendingUp, accent: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Open Leads', value: String(leads.length), href: '/dashboard/sales/leads', icon: Users, accent: 'text-amber-600 dark:text-amber-400' },
            { label: 'Clients', value: String(clients.length), href: '/dashboard/clients', icon: Users, accent: 'text-blue-600 dark:text-blue-400' },
            { label: 'Open Tasks', value: String(loadedTasks.filter((task) => task.status !== 'completed').length), href: '/dashboard/tasks', icon: ClipboardList, accent: 'text-blue-600 dark:text-blue-400' },
          ])
          setTasks(loadedTasks)
          setFollowUps(followups)
        } else if (activeRole === 'developer') {
          const [projects, loadedTasks] = await Promise.all([
            api.get<Project[]>('/projects'),
            api.get<Task[]>('/tasks'),
          ])
          const inProgress = projects.filter((project) => project.status === 'in_progress').length
          const averageProgress = projects.length
            ? Math.round(projects.reduce((sum, project) => sum + Number(project.progress || 0), 0) / projects.length)
            : 0
          setMetrics([
            { label: 'Assigned Projects', value: String(projects.length), href: '/dashboard/projects', icon: ClipboardList, accent: 'text-blue-600 dark:text-blue-400' },
            { label: 'In Progress', value: String(inProgress), href: '/dashboard/projects/progress', icon: TrendingUp, accent: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Average Progress', value: `${averageProgress}%`, href: '/dashboard/developer-progress', icon: TrendingUp, accent: 'text-amber-600 dark:text-amber-400' },
            { label: 'Open Tasks', value: String(loadedTasks.filter((task) => task.status !== 'completed').length), href: '/dashboard/tasks', icon: ClipboardList, accent: 'text-blue-600 dark:text-blue-400' },
          ])
          setTasks(loadedTasks)
        } else {
          setMetrics([])
        }
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (role === 'pending') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100">
        <section className="max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h1 className="text-2xl font-bold">Account pending approval</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-zinc-400">
            Your account is pending approval. Please contact the workspace owner to assign your role.
          </p>
        </section>
      </div>
    )
  }

  const quickActions = role === 'owner'
    ? [
      { label: 'Add Client', href: '/dashboard/clients/new' },
      { label: 'Add Project', href: '/dashboard/projects/new' },
      { label: 'Add Lead', href: '/dashboard/sales/leads/new' },
    ]
    : role === 'sales'
      ? [
        { label: 'Add Lead', href: '/dashboard/sales/leads/new' },
        { label: 'View Sales Pipeline', href: '/dashboard/sales/pipeline' },
        { label: 'View Clients', href: '/dashboard/clients' },
      ]
      : role === 'developer'
        ? [
          { label: 'View Projects', href: '/dashboard/projects' },
          { label: 'Track Progress', href: '/dashboard/developer-progress' },
          { label: 'View Tasks', href: '/dashboard/tasks' },
        ]
        : []

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-[#FAFAFA] sm:px-10 lg:px-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2563eb]">Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            {role === 'developer' ? 'Your project delivery overview.' : role === 'sales' ? 'Your sales activity and pipeline.' : 'Your agency workspace overview.'}
          </p>
        </div>
      </header>

      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Link key={metric.label} href={metric.href} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-[#27272A] dark:bg-[#111114]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{metric.label}</p>
                <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <p className={`mt-4 text-3xl font-bold tracking-tight tabular-nums ${metric.accent}`}>{loading ? '—' : metric.value}</p>
            </Link>
          )
        })}
      </section>

      <section className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2" aria-label="Workspace activity and quick actions">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-sm font-semibold"> {role === 'developer' ? 'Tasks' : 'Upcoming Follow-ups'}</h2>
          {loading ? <p className="mt-4 text-sm text-slate-500">Loading activity...</p> : (role === 'developer' ? tasks.length === 0 : followUps.length === 0) ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-zinc-400">No activity records yet.</p>
          ) : role === 'developer' ? (
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-[#27272A]">
              {tasks.slice(0, 5).map((task) => <li key={task.id} className="py-3 text-sm"><span className="font-medium">{task.title}</span><span className="ml-2 text-slate-500">{task.status}{task.due_date ? ` · Due ${task.due_date}` : ''}</span></li>)}
            </ul>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-[#27272A]">
              {followUps.slice(0, 5).map((followUp) => (
                <li key={followUp.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2"><CalendarClock className="h-4 w-4 shrink-0 text-blue-600" /><span className="truncate font-medium">{followUp.company} · {followUp.contact}</span></span>
                  <span className="shrink-0 text-xs text-slate-500">{followUp.due_date}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-sm font-semibold">Quick Actions</h2>
          <div className="mt-4 space-y-3">
            {quickActions.map((action) => (
              <Link key={action.label} href={action.href} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-medium transition hover:border-blue-300 hover:bg-white dark:border-[#1E1E22] dark:bg-[#09090B]/60 dark:hover:border-blue-800 dark:hover:bg-[#111114]">
                {action.label}<ArrowUpRight className="h-4 w-4 text-blue-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
