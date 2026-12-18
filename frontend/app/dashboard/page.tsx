'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  CalendarClock,
  Plus,
  TrendingUp,
  Users,
  ClipboardList,
  IndianRupee,
  Activity,
  UserPlus,
} from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Realistic mock data used when the backend is empty/unreachable (demo mode).
const MOCK = {
  revenue: '₹4.2L',
  clients: 8,
  projects: 12,
  leads: 24,
  followUps: [
    { id: '1', title: 'Follow up with Rajesh — Mobile app proposal', due: 'Today, 4:00 PM', tone: 'urgent' },
    { id: '2', title: 'Send revised quote to Nebula Labs', due: 'Tomorrow, 11:00 AM', tone: 'soon' },
    { id: '3', title: 'Check in with Priya on onboarding docs', due: 'Fri, 2:30 PM', tone: 'soon' },
    { id: '4', title: 'Schedule demo for Zenify checkout flow', due: 'Mon, 10:00 AM', tone: 'later' },
  ],
  activity: [
    { id: '1', text: 'Lead "Zenify" moved to Negotiation', time: '12m ago' },
    { id: '2', text: 'Payment of ₹85,000 received from Nebula Labs', time: '1h ago' },
    { id: '3', text: 'Project "FoodDash v2" entered QA phase', time: '3h ago' },
    { id: '4', text: 'New developer Aman added to the workspace', time: 'Yesterday' },
  ],
}

export default function DashboardPage() {
  const [counts, setCounts] = useState({ clients: 0, projects: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
    Promise.all([
      fetch(`${API_URL}/clients`, { headers }),
      fetch(`${API_URL}/projects`, { headers }),
    ]).then(async ([clients, projects]) => {
      const [clientData, projectData] = await Promise.all([
        clients.ok ? clients.json() : [], projects.ok ? projects.json() : [],
      ])
      setCounts({ clients: Array.isArray(clientData) ? clientData.length : 0, projects: Array.isArray(projectData) ? projectData.length : 0 })
    }).catch(() => setCounts({ clients: 0, projects: 0 })).finally(() => setLoading(false))
  }, [])

  const hasBackendData = !loading && (counts.clients > 0 || counts.projects > 0)

  const kpis = [
    {
      label: 'Monthly Revenue',
      value: hasBackendData ? '—' : MOCK.revenue,
      trend: '+18%',
      icon: IndianRupee,
      href: '/dashboard/analytics',
      accent: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
    {
      label: 'Active Clients',
      value: hasBackendData ? String(counts.clients) : String(MOCK.clients),
      trend: '+2',
      icon: Users,
      href: '/dashboard/clients',
      accent: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      label: 'Active Projects',
      value: hasBackendData ? String(counts.projects) : String(MOCK.projects),
      trend: '+3',
      icon: ClipboardList,
      href: '/dashboard/projects',
      accent: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      label: 'Open Leads',
      value: String(MOCK.leads),
      trend: '+24%',
      icon: TrendingUp,
      href: '/dashboard/sales/leads',
      accent: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
  ]

  const quickActions = [
    { label: 'Add Client', desc: 'Create a new client record', href: '/dashboard/clients/new', icon: UserPlus },
    { label: 'Add Project', desc: 'Start tracking a new delivery', href: '/dashboard/projects/new', icon: Plus },
    { label: 'Add Lead', desc: 'Capture an inbound enquiry', href: '/dashboard/sales/leads/new', icon: Plus },
  ]

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-[#FAFAFA] sm:px-10 lg:px-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2563eb]">Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">A sharp, real-time view of your agency.</p>
        </div>
        <Link
          href="/dashboard/analytics"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition-all hover:border-blue-300 hover:text-[#2563eb] hover:shadow dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
        >
          View analytics
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </header>

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-[#27272A] dark:bg-[#111114] dark:hover:border-zinc-700"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{kpi.label}</p>
                <span className={`grid h-8 w-8 place-items-center rounded-lg ${kpi.iconBg}`}>
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className={`text-3xl font-bold tracking-tight tabular-nums ${kpi.accent}`}>
                  {loading ? '—' : kpi.value}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600 tabular-nums dark:bg-emerald-500/10 dark:text-emerald-400">
                  <ArrowUpRight className="h-3 w-3" strokeWidth={2.5} />
                  {kpi.trend}
                </span>
              </div>
            </Link>
          )
        })}
      </section>

      {/* Bottom grid: activity feed + quick actions */}
      <section className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2" aria-label="Overview and quick actions">
        {/* Upcoming Follow-ups / Recent Activity */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-[#27272A]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#FAFAFA]">Upcoming Follow-ups & Recent Activity</h2>
            <Link
              href="/dashboard/sales/follow-ups"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563eb] transition-colors hover:text-[#1d4ed8] dark:hover:text-blue-400"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </Link>
          </div>

          <div className="px-5 py-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-zinc-500">Follow-ups</h3>
            <ul className="mt-2 space-y-2">
              {MOCK.followUps.map((f) => (
                <li
                  key={f.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 transition-colors hover:border-blue-200 hover:bg-white dark:border-[#1E1E22] dark:bg-[#09090B]/60 dark:hover:border-blue-800 dark:hover:bg-[#111114]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CalendarClock
                      className={`h-4 w-4 shrink-0 ${
                        f.tone === 'urgent'
                          ? 'text-red-500'
                          : f.tone === 'soon'
                            ? 'text-amber-500'
                            : 'text-slate-400 dark:text-zinc-500'
                      }`}
                      strokeWidth={2}
                    />
                    <span className="truncate text-sm text-slate-700 dark:text-zinc-300">{f.title}</span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums dark:text-zinc-500">{f.due}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-zinc-500">Recent Activity</h3>
            <ul className="mt-2 space-y-3">
              {MOCK.activity.map((a) => (
                <li key={a.id} className="flex items-start gap-2.5">
                  <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-50 text-[#2563eb] dark:bg-blue-500/10 dark:text-blue-400">
                    <Activity className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                  <span className="text-sm text-slate-600 dark:text-zinc-400">
                    {a.text}
                    <span className="ml-2 whitespace-nowrap text-xs text-slate-400 tabular-nums dark:text-zinc-600">{a.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#FAFAFA]">Quick Actions</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">Jump straight into creating records.</p>
          <div className="mt-4 space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="group flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3.5 transition-all duration-200 hover:-translate-y-px hover:border-blue-300 hover:bg-white hover:shadow-md dark:border-[#1E1E22] dark:bg-[#09090B]/60 dark:hover:border-blue-800 dark:hover:bg-[#111114]"
                >
                  <span className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-[#2563eb] transition-colors group-hover:bg-[#2563eb] group-hover:text-white dark:bg-blue-500/10 dark:text-blue-400">
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-slate-800 dark:text-zinc-200">{action.label}</span>
                      <span className="block text-xs text-slate-500 dark:text-zinc-500">{action.desc}</span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 transition-all group-hover:text-[#2563eb] dark:text-zinc-600 dark:group-hover:text-blue-400" strokeWidth={2} />
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
