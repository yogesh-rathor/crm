'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Code2, ClipboardList, UserPlus } from 'lucide-react'
import { api } from '../../../lib/api'
import { getUserRole } from '../../../lib/demoAuth'
import ModuleListShell, { type ListView } from '../components/ModuleListShell'

type Developer = { id: string; dev_code?: string; name: string; email: string; status: string; created_at?: string }

const statusClass = (status: string) => status === 'active'
  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
  : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'

export default function DevelopersPage() {
  const [developers, setDevelopers] = useState<Developer[]>([])
  const [role] = useState(getUserRole)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [view, setView] = useState<ListView>('list')
  const [statuses, setStatuses] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    api.get<Developer[]>('/developers')
      .then(setDevelopers)
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [])

  const statusOptions = useMemo(() => Array.from(new Set(developers.map((developer) => developer.status).filter(Boolean))).sort(), [developers])
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return developers.filter((developer) => {
      const matchesSearch = !term || [developer.dev_code, developer.name, developer.email, developer.status].some((value) => value?.toLocaleLowerCase().includes(term))
      const created = developer.created_at?.slice(0, 10) || ''
      return matchesSearch && (!statuses.length || statuses.includes(developer.status)) && (!fromDate || created >= fromDate) && (!toDate || created <= toDate)
    })
  }, [developers, fromDate, search, statuses, toDate])

  const toggleSelected = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  const selectVisible = () => setSelected((current) => filtered.every((developer) => current.includes(developer.id))
    ? current.filter((id) => !filtered.some((developer) => developer.id === id))
    : Array.from(new Set([...current, ...filtered.map((developer) => developer.id)])))

  return (
    <ModuleListShell
      title="Developers"
      description="Team directory, project assignments, and delivery progress."
      createHref={role === 'owner' ? '/dashboard/developers/new' : undefined}
      createLabel="Create Developer"
      search={search}
      onSearchChange={setSearch}
      view={view}
      onViewChange={setView}
      filters={
        <>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Filter by Status</legend>
            <div className="space-y-2">{statusOptions.map((status) => <label key={status} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" checked={statuses.includes(status)} onChange={() => setStatuses((current) => current.includes(status) ? current.filter((item) => item !== status) : [...current, status])} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{status.replace('_', ' ')}</label>)}</div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Created Date</legend>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">From<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">To<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
          </fieldset>
        </>
      }
    >
      {loadError && <p role="alert" className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{loadError}</p>}
      <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 dark:border-[#27272A]">
        <Link href="/dashboard/developers/assignments" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 dark:border-[#27272A]">
          <ClipboardList className="h-5 w-5 text-blue-600" /><span><span className="block text-sm font-semibold">Assignments</span><span className="text-xs text-slate-500 dark:text-zinc-400">Review developer and project assignments</span></span>
        </Link>
        <Link href="/dashboard/developer-progress" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 dark:border-[#27272A]">
          <Code2 className="h-5 w-5 text-blue-600" /><span><span className="block text-sm font-semibold">Progress tracker</span><span className="text-xs text-slate-500 dark:text-zinc-400">Track hours and delivery progress</span></span>
        </Link>
      </div>
      {loading ? <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">Loading developers...</p> : filtered.length === 0 ? (
        <div className="p-10 text-center"><p className="text-sm text-slate-500 dark:text-zinc-400">{developers.length ? 'No developers match these filters.' : 'No developers added yet.'}</p>{role === 'owner' && !developers.length && <Link href="/dashboard/developers/new" className="mt-4 inline-flex btn-primary"><UserPlus className="mr-2 h-4 w-4" />Create your first developer</Link>}</div>
      ) : view === 'kanban' ? (
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {statusOptions.map((status) => {
            const group = filtered.filter((developer) => developer.status === status)
            return <section key={status} className="min-h-36 rounded-lg bg-slate-50 p-3 dark:bg-[#09090B]"><h2 className="mb-2 flex items-center justify-between text-sm font-semibold capitalize">{status.replace('_', ' ')}<span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 dark:bg-[#18181B]">{group.length}</span></h2><div className="space-y-2">{group.map((developer) => <article key={developer.id} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-[#27272A] dark:bg-[#111114]"><div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold">{developer.name}</span><span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{developer.dev_code || '—'}</span></div><p className="mt-1 truncate text-xs text-slate-500 dark:text-zinc-400">{developer.email}</p></article>)}</div></section>
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#18181B] dark:text-zinc-400">
              <tr><th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all visible developers" checked={filtered.length > 0 && filtered.every((developer) => selected.includes(developer.id))} onChange={selectVisible} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></th><th className="px-3 py-3">Developer ID</th><th className="px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Team Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">{filtered.map((developer) => <tr key={developer.id} className="hover:bg-slate-50 dark:hover:bg-[#1A1A1E]">
              <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${developer.name}`} checked={selected.includes(developer.id)} onChange={() => toggleSelected(developer.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></td>
              <td className="px-3 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{developer.dev_code || '—'}</span></td>
              <td className="px-3 py-3 font-semibold">{developer.name}</td><td className="px-3 py-3 text-slate-600 dark:text-zinc-400">{developer.email}</td>
              <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass(developer.status)}`}>{developer.status.replace('_', ' ')}</span></td>
              <td className="whitespace-nowrap px-3 py-3"><Link href="/dashboard/developers/assignments" className="font-medium text-blue-700 hover:underline dark:text-blue-300">Assignments</Link><Link href="/dashboard/developer-progress" className="ml-3 font-medium text-slate-600 hover:underline dark:text-zinc-300">Progress</Link></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
    </ModuleListShell>
  )
}
