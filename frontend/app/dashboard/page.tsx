'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Activity as ActivityIcon, BriefcaseBusiness, CheckCircle2, CircleDollarSign, ClipboardList, Users, TrendingUp } from 'lucide-react'
import { api, type LeadRecord } from '../../lib/api'
import { getUserRole, type UserRole } from '../../lib/demoAuth'
import { formatMoney, getWorkspaceCurrency, parseMoneyAmount } from '../../lib/money'

type Client = { id: string; created_at?: string }
type Project = { id: string; name: string; project_code?: string; status: string; progress?: number; end_date?: string; created_at?: string }
type Task = { id: string; title: string; status: string; due_date?: string; created_at?: string }
type FollowUp = { id: string; company: string; contact: string; due_date: string; status: string; type?: string; created_at?: string }
type Payment = { id: string; amount: number; currency?: string; status: string; date: string; description?: string; created_at?: string }
type Activity = { id: string; title: string; detail: string; date: string; href: string; type: 'lead' | 'project' | 'payment' | 'task' | 'followup' }
type Metric = { label: string; value: string; href: string; icon: typeof Users; tint: string }

const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272A] dark:bg-[#111114]'
const roleMoneyTotals = (payments: Payment[]) => {
  const grouped = payments.reduce<Record<string, number>>((accumulator, payment) => {
    const currency = payment.currency || getWorkspaceCurrency()
    accumulator[currency] = (accumulator[currency] || 0) + parseMoneyAmount(payment.amount)
    return accumulator
  }, {})
  return Object.entries(grouped).map(([currency, total]) => formatMoney(total, currency)).join(' · ') || formatMoney(0)
}

function activityFor(
  role: UserRole,
  leads: LeadRecord[],
  projects: Project[],
  payments: Payment[],
  tasks: Task[],
  followups: FollowUp[],
): Activity[] {
  const entries: Activity[] = []
  if (role !== 'developer') {
    leads.forEach((lead) => entries.push({
      id: `lead-${lead.id}`,
      title: `New lead: ${lead.company}`,
      detail: `${lead.contact} · ${formatMoney(lead.deal_value, lead.currency)}`,
      date: lead.created_at || '',
      href: `/dashboard/sales/leads/${lead.id}`,
      type: 'lead',
    }))
    followups.forEach((followup) => entries.push({
      id: `followup-${followup.id}`,
      title: `Follow-up: ${followup.company}`,
      detail: `${followup.type || 'Activity'} · Due ${followup.due_date}`,
      date: followup.created_at || followup.due_date,
      href: '/dashboard/sales/follow-ups',
      type: 'followup',
    }))
  }
  projects.forEach((project) => entries.push({
    id: `project-${project.id}`,
    title: `Project: ${project.name}`,
    detail: `${project.project_code || 'Project'} · ${project.status.split('_').join(' ')}`,
    date: project.created_at || project.end_date || '',
    href: '/dashboard/projects',
    type: 'project',
  }))
  payments.forEach((payment) => entries.push({
    id: `payment-${payment.id}`,
    title: payment.description || 'Payment recorded',
    detail: `${formatMoney(payment.amount, payment.currency)} · ${payment.status}`,
    date: payment.created_at || payment.date,
    href: '/dashboard/payments',
    type: 'payment',
  }))
  tasks.forEach((task) => entries.push({
    id: `task-${task.id}`,
    title: task.title,
    detail: `${task.status.split('_').join(' ')}${task.due_date ? ` · Due ${task.due_date}` : ''}`,
    date: task.created_at || task.due_date || '',
    href: '/dashboard/tasks',
    type: 'task',
  }))
  return entries
    .filter((entry) => entry.date)
    .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
    .slice(0, 7)
}

function dealStage(lead: LeadRecord) {
  if (lead.status === 'closed_won') return 'Won'
  if (lead.status === 'closed_lost') return 'Lost'
  if (lead.stage === 'Discovery') return 'Contacted'
  if (lead.stage === 'Proposal') return 'Proposal'
  if (lead.stage === 'Negotiation') return 'Negotiation'
  return 'New Lead'
}

function RevenueTrend({ payments, loading }: { payments: Payment[]; loading: boolean }) {
  const paidPayments = payments.filter((payment) => payment.status === 'paid')
  const currencies = Array.from(new Set(paidPayments.map((payment) => payment.currency || getWorkspaceCurrency())))
  const [currency, setCurrency] = useState('INR')
  useEffect(() => {
    setCurrency(getWorkspaceCurrency())
  }, [])
  useEffect(() => {
    if (currencies.length && !currencies.includes(currency)) setCurrency(currencies[0])
  }, [currencies, currency])

  const months = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1)
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      const total = paidPayments
        .filter((payment) => (payment.currency || getWorkspaceCurrency()) === currency && String(payment.date || '').slice(0, 7) === key)
        .reduce((sum, payment) => sum + parseMoneyAmount(payment.amount), 0)
      return { key, label: month.toLocaleDateString(undefined, { month: 'short' }), total }
    })
  }, [paidPayments, currency])
  const maximum = Math.max(1, ...months.map((month) => month.total))

  return (
    <section className={cardClass}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="font-semibold">Revenue Trend</h2><p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">Paid payments over the last six months</p></div>
        <label className="sr-only" htmlFor="trend-currency">Revenue chart currency</label>
        <select id="trend-currency" className="input w-auto py-2 text-xs" value={currency} onChange={(event) => setCurrency(event.target.value)}>{currencies.length ? currencies.map((code) => <option key={code} value={code}>{code}</option>) : <option value="INR">INR</option>}</select>
      </header>
      <div role="img" aria-label={`Revenue trend in ${currency} over the last six months`} className="mt-6 grid h-48 grid-cols-6 items-end gap-3 border-b border-slate-200 pb-2 dark:border-[#27272A]">
        {months.map((month) => {
          const height = month.total ? Math.max(7, (month.total / maximum) * 100) : 0
          return <div key={month.key} className="flex h-full flex-col items-center justify-end gap-2">
            <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">{month.total ? formatMoney(month.total, currency) : ''}</span>
            <div className="flex h-28 w-full items-end"><div className="w-full rounded-t-md bg-blue-500 transition-all dark:bg-blue-400" style={{ height: `${height}%` }} title={`${month.label}: ${formatMoney(month.total, currency)}`} /></div>
            <span className="text-xs text-slate-500 dark:text-zinc-400">{month.label}</span>
          </div>
        })}
      </div>
      {loading && <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400">Loading payment history…</p>}
    </section>
  )
}

export default function DashboardPage() {
  const [role, setRole] = useState<UserRole>('pending')
  const [clients, setClients] = useState<Client[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [leads, setLeads] = useState<LeadRecord[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [followups, setFollowups] = useState<FollowUp[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const activeRole = getUserRole()
    setRole(activeRole)
    const load = async () => {
      try {
        if (activeRole === 'owner') {
          const [loadedClients, loadedProjects, loadedLeads, loadedPayments, loadedTasks, loadedFollowups] = await Promise.all([
            api.get<Client[]>('/clients'), api.get<Project[]>('/projects'), api.get<LeadRecord[]>('/leads'),
            api.get<Payment[]>('/payments'), api.get<Task[]>('/tasks'), api.get<FollowUp[]>('/followups'),
          ])
          setClients(loadedClients)
          setProjects(loadedProjects)
          setLeads(loadedLeads)
          setPayments(loadedPayments)
          setTasks(loadedTasks)
          setFollowups(loadedFollowups)
        } else if (activeRole === 'sales') {
          const [loadedClients, loadedLeads, loadedTasks, loadedFollowups] = await Promise.all([
            api.get<Client[]>('/clients'), api.get<LeadRecord[]>('/leads'), api.get<Task[]>('/tasks'), api.get<FollowUp[]>('/followups'),
          ])
          setClients(loadedClients)
          setLeads(loadedLeads)
          setTasks(loadedTasks)
          setFollowups(loadedFollowups)
        } else if (activeRole === 'developer') {
          const [loadedProjects, loadedTasks] = await Promise.all([api.get<Project[]>('/projects'), api.get<Task[]>('/tasks')])
          setProjects(loadedProjects)
          setTasks(loadedTasks)
        }
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  const metrics: Metric[] = role === 'owner'
    ? [
      { label: 'Active Projects', value: String(projects.filter((project) => !['completed', 'cancelled'].includes(project.status)).length), href: '/dashboard/projects', icon: BriefcaseBusiness, tint: 'text-blue-600 dark:text-blue-400' },
      { label: 'Total Leads', value: String(leads.length), href: '/dashboard/sales/leads', icon: Users, tint: 'text-violet-600 dark:text-violet-400' },
      { label: 'Deals Won', value: String(leads.filter((lead) => dealStage(lead) === 'Won').length), href: '/dashboard/sales/pipeline', icon: CheckCircle2, tint: 'text-emerald-600 dark:text-emerald-400' },
      { label: 'Revenue Collected', value: roleMoneyTotals(payments.filter((payment) => payment.status === 'paid')), href: '/dashboard/payments', icon: CircleDollarSign, tint: 'text-amber-600 dark:text-amber-400' },
    ]
    : role === 'sales'
      ? [
        { label: 'Total Leads', value: String(leads.length), href: '/dashboard/sales/leads', icon: Users, tint: 'text-blue-600 dark:text-blue-400' },
        { label: 'Deals Won', value: String(leads.filter((lead) => dealStage(lead) === 'Won').length), href: '/dashboard/sales/pipeline', icon: CheckCircle2, tint: 'text-emerald-600 dark:text-emerald-400' },
        { label: 'Clients', value: String(clients.length), href: '/dashboard/clients', icon: BriefcaseBusiness, tint: 'text-violet-600 dark:text-violet-400' },
        { label: 'Open Tasks', value: String(tasks.filter((task) => task.status !== 'completed').length), href: '/dashboard/tasks', icon: ClipboardList, tint: 'text-amber-600 dark:text-amber-400' },
      ]
      : [
        { label: 'Active Projects', value: String(projects.filter((project) => !['completed', 'cancelled'].includes(project.status)).length), href: '/dashboard/projects', icon: BriefcaseBusiness, tint: 'text-blue-600 dark:text-blue-400' },
        { label: 'Average Progress', value: `${projects.length ? Math.round(projects.reduce((sum, project) => sum + Number(project.progress || 0), 0) / projects.length) : 0}%`, href: '/dashboard/developer-progress', icon: TrendingUp, tint: 'text-violet-600 dark:text-violet-400' },
        { label: 'Completed Projects', value: String(projects.filter((project) => project.status === 'completed').length), href: '/dashboard/projects', icon: CheckCircle2, tint: 'text-emerald-600 dark:text-emerald-400' },
        { label: 'Open Tasks', value: String(tasks.filter((task) => task.status !== 'completed').length), href: '/dashboard/tasks', icon: ClipboardList, tint: 'text-amber-600 dark:text-amber-400' },
      ]

  const activities = activityFor(role, leads, projects, payments, tasks, followups)
  const dealBreakdown = ['New Lead', 'Contacted', 'Proposal', 'Negotiation', 'Won', 'Lost'].map((stage) => ({
    stage,
    count: leads.filter((lead) => dealStage(lead) === stage).length,
  }))
  const maxDealCount = Math.max(1, ...dealBreakdown.map((item) => item.count))
  const quickActions = role === 'owner'
    ? [{ label: 'Add Lead', href: '/dashboard/sales/leads/new' }, { label: 'Add Project', href: '/dashboard/projects/new' }, { label: 'Record Payment', href: '/dashboard/payments/new' }]
    : role === 'sales'
      ? [{ label: 'Add Lead', href: '/dashboard/sales/leads/new' }, { label: 'View Pipeline', href: '/dashboard/sales/pipeline' }, { label: 'View Clients', href: '/dashboard/clients' }]
      : [{ label: 'View Projects', href: '/dashboard/projects' }, { label: 'Track Progress', href: '/dashboard/developer-progress' }, { label: 'View Tasks', href: '/dashboard/tasks' }]

  if (loading && role === 'pending') {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#09090B]"><p className="text-sm text-slate-500 dark:text-zinc-400">Loading workspace…</p></div>
  }
  if (role === 'pending') {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100"><section className={cardClass}><h1 className="text-2xl font-bold">Account pending approval</h1><p className="mt-3 text-sm text-slate-600 dark:text-zinc-400">Your account is pending approval. Please contact the workspace owner to assign your role.</p></section></div>
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-8 lg:px-10">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-400">Workspace</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Dashboard</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">{role === 'developer' ? 'Your project delivery at a glance.' : role === 'sales' ? 'Your sales performance and next actions.' : 'Your agency performance at a glance.'}</p></div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold capitalize text-slate-600 dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-300">{role} workspace</span>
      </header>
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return <Link key={metric.label} href={metric.href} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-[#27272A] dark:bg-[#111114] dark:hover:border-blue-900">
            <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{metric.label}</p><Icon className={`h-5 w-5 ${metric.tint}`} /></div>
            <p className={`mt-4 break-words text-2xl font-bold tracking-tight tabular-nums ${metric.tint}`}>{loading ? '—' : metric.value}</p>
          </Link>
        })}
      </section>

      <section className={`mt-5 grid gap-5 ${role === 'owner' ? 'xl:grid-cols-[1.4fr_0.9fr]' : 'lg:grid-cols-2'}`}>
        {role === 'owner' && <RevenueTrend payments={payments} loading={loading} />}
        {(role === 'owner' || role === 'sales') && <section className={cardClass}>
          <header className="flex items-center justify-between"><div><h2 className="font-semibold">Deal Status</h2><p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{leads.length} opportunities by stage</p></div><Link href="/dashboard/sales/pipeline" className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300">View pipeline</Link></header>
          <div className="mt-5 space-y-3">{dealBreakdown.map((item) => <div key={item.stage}>
            <div className="mb-1.5 flex justify-between text-xs"><span className="text-slate-600 dark:text-zinc-300">{item.stage}</span><span className="font-semibold">{item.count}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-[#27272A]"><div className="h-full rounded-full bg-blue-500 dark:bg-blue-400" style={{ width: `${(item.count / maxDealCount) * 100}%` }} /></div>
          </div>)}</div>
        </section>}
        <section className={cardClass}>
          <header className="flex items-center justify-between"><div><h2 className="font-semibold">Recent Activity</h2><p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">Latest updates across your workspace</p></div><ActivityIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" /></header>
          {loading ? <p className="mt-5 text-sm text-slate-500 dark:text-zinc-400">Loading activity…</p> : activities.length ? <ul className="mt-3 divide-y divide-slate-100 dark:divide-[#27272A]">{activities.map((activity) => <li key={activity.id}><Link href={activity.href} className="flex items-start justify-between gap-3 py-3 hover:text-blue-700 dark:hover:text-blue-300"><span className="min-w-0"><span className="block truncate text-sm font-medium">{activity.title}</span><span className="mt-1 block truncate text-xs text-slate-500 dark:text-zinc-400">{activity.detail}</span></span><time className="shrink-0 text-[11px] text-slate-500 dark:text-zinc-400">{new Date(activity.date).toLocaleDateString()}</time></Link></li>)}</ul> : <p className="mt-5 text-sm text-slate-500 dark:text-zinc-400">No recent activity yet.</p>}
        </section>
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#111114]">
        <h2 className="font-semibold">Quick Actions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{quickActions.map((action) => <Link key={action.href} href={action.href} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium transition hover:border-blue-300 hover:bg-white dark:border-[#27272A] dark:bg-[#09090B] dark:hover:border-blue-900 dark:hover:bg-[#1A1A1E]">{action.label} <span className="ml-1 text-blue-600 dark:text-blue-400">↗</span></Link>)}</div>
      </section>
    </div>
  )
}
