'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { api } from '../../../lib/api'
import { getUserRole, type UserRole } from '../../../lib/demoAuth'

type SearchRecord = Record<string, unknown> & { id?: string }
type SearchResult = { module: string; code?: string; title: string; subtitle: string; href: string; searchable: string }

const text = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value) : ''

export default function GlobalSearchPage() {
  const router = useRouter()
  const [role, setRole] = useState<UserRole>('pending')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setRole(getUserRole())
    setQuery(new URLSearchParams(window.location.search).get('q') || '')
  }, [])

  useEffect(() => {
    if (role === 'pending') return
    let active = true
    setLoading(true)
    setError('')

    const sources: { module: string; path: string; makeResult: (record: SearchRecord) => SearchResult | null }[] = []
    if (role === 'owner' || role === 'sales') {
      sources.push(
        { module: 'Leads', path: '/leads', makeResult: (record) => record.id ? { module: 'Lead', title: text(record.company) || 'Lead', subtitle: [text(record.contact), text(record.email)].filter(Boolean).join(' · '), code: text(record.client_code), href: `/dashboard/sales/leads/${record.id}`, searchable: Object.values(record).map(text).join(' ') } : null },
        { module: 'Clients', path: '/clients', makeResult: (record) => record.id ? { module: 'Client', title: text(record.name) || 'Client', subtitle: [text(record.company), text(record.email)].filter(Boolean).join(' · '), code: text(record.client_code), href: `/dashboard/clients/${record.id}`, searchable: Object.values(record).map(text).join(' ') } : null },
      )
    }
    if (role === 'owner' || role === 'developer') {
      sources.push(
        { module: 'Projects', path: '/projects', makeResult: (record) => record.id ? { module: 'Project', title: text(record.name) || 'Project', subtitle: `${text(record.client_name)} · ${text(record.status)}`, code: text(record.project_code), href: `/dashboard/projects/${record.id}`, searchable: Object.values(record).map(text).join(' ') } : null },
        { module: 'Developers', path: '/developers', makeResult: (record) => record.id ? { module: 'Developer', title: text(record.name) || 'Developer', subtitle: text(record.email), code: text(record.dev_code), href: '/dashboard/developers', searchable: Object.values(record).map(text).join(' ') } : null },
      )
    }
    if (role === 'owner') {
      sources.push({ module: 'Payments', path: '/payments', makeResult: (record) => record.id ? { module: 'Payment', title: text(record.description) || text(record.type) || 'Payment', subtitle: `${text(record.client_name)} · ${text(record.status)}`, code: text(record.project_code) || text(record.client_code), href: `/dashboard/payments/${record.id}`, searchable: Object.values(record).map(text).join(' ') } : null })
    }
    sources.push({ module: 'Tasks', path: '/tasks', makeResult: (record) => record.id ? { module: 'Task', title: text(record.title) || 'Task', subtitle: `${text(record.status)} · ${text(record.due_date)}`, href: '/dashboard/tasks', searchable: Object.values(record).map(text).join(' ') } : null })

    Promise.allSettled(sources.map(async (source) => ({
      source,
      records: await api.get<SearchRecord[]>(source.path),
    }))).then((settled) => {
      if (!active) return
      const failures = settled.filter((item) => item.status === 'rejected')
      const searchTerm = query.trim().toLocaleLowerCase()
      const matches = settled.flatMap((item) => {
        if (item.status !== 'fulfilled') return []
        return item.value.records
          .map(item.value.source.makeResult)
          .filter((result): result is SearchResult => result !== null && (!searchTerm || result.searchable.toLocaleLowerCase().includes(searchTerm)))
      }).slice(0, 60)
      setResults(matches)
      if (failures.length === sources.length) setError('Unable to load CRM search results. Please try again.')
      setLoading(false)
    })

    return () => { active = false }
  }, [query, role])

  const countLabel = useMemo(() => `${results.length} ${results.length === 1 ? 'result' : 'results'}`, [results.length])

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">Search CRM</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Search records available to your role.</p>
        <form className="mt-5 flex gap-2" onSubmit={(event) => {
          event.preventDefault()
          router.replace(`/dashboard/search?q=${encodeURIComponent(query.trim())}`)
        }}>
          <label className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, email, code, or status" className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm dark:border-[#3F3F46] dark:bg-[#111114] dark:text-zinc-100" />
          </label>
          <button className="rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">Search</button>
        </form>

        <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <div className="border-b border-slate-200 px-4 py-3 text-sm font-medium text-slate-500 dark:border-[#27272A] dark:text-zinc-400">{loading ? 'Searching...' : countLabel}</div>
          {error && <p role="alert" className="p-5 text-sm text-red-600 dark:text-red-400">{error}</p>}
          {!loading && !error && results.length === 0 && <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">No matching records found.</p>}
          <ul className="divide-y divide-slate-100 dark:divide-[#27272A]">
            {results.map((result, index) => (
              <li key={`${result.module}-${result.href}-${index}`}>
                <Link href={result.href} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#1A1A1E]">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold">{result.title}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">{result.module}</span>
                      {result.code && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{result.code}</span>}
                    </span>
                    <span className="mt-1 block truncate text-xs text-slate-500 dark:text-zinc-400">{result.subtitle || '—'}</span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-blue-700 dark:text-blue-300">Open</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
