'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../lib/api'
import ModuleListShell, { type ListView } from '../components/ModuleListShell'

interface Client {
  id: string
  client_code?: string
  name: string
  email: string
  company: string
  phone: string
  status: string
  created_at?: string
}

const statusClass = (status: string) => {
  if (status === 'active') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
  if (status === 'prospect' || status === 'lead') return 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
  return 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [view, setView] = useState<ListView>('list')
  const [statuses, setStatuses] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    api.get<Client[]>('/clients')
      .then(setClients)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const statusOptions = useMemo(() => Array.from(new Set(clients.map((client) => client.status).filter(Boolean))).sort(), [clients])
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return clients.filter((client) => {
      const matchesSearch = !term || [client.client_code, client.name, client.email, client.company, client.phone].some((value) => value?.toLocaleLowerCase().includes(term))
      const created = client.created_at?.slice(0, 10) || ''
      return matchesSearch && (!statuses.length || statuses.includes(client.status)) && (!fromDate || created >= fromDate) && (!toDate || created <= toDate)
    })
  }, [clients, fromDate, search, statuses, toDate])

  const toggleStatus = (status: string) => setStatuses((current) => current.includes(status) ? current.filter((value) => value !== status) : [...current, status])
  const toggleSelected = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  const selectVisible = () => setSelected((current) => filtered.every((client) => current.includes(client.id))
    ? current.filter((id) => !filtered.some((client) => client.id === id))
    : Array.from(new Set([...current, ...filtered.map((client) => client.id)])))

  const handleDelete = async (clientId: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return
    try {
      await api.delete(`/clients/${clientId}`)
      setClients((current) => current.filter((client) => client.id !== clientId))
      setSelected((current) => current.filter((id) => id !== clientId))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete client')
    }
  }

  return (
    <ModuleListShell
      title="Clients"
      description="Manage client relationships and account details."
      createHref="/dashboard/clients/new"
      createLabel="Create Client"
      search={search}
      onSearchChange={setSearch}
      view={view}
      onViewChange={setView}
      filters={
        <>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Filter by Status</legend>
            <div className="space-y-2">{statusOptions.length ? statusOptions.map((status) => <label key={status} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" checked={statuses.includes(status)} onChange={() => toggleStatus(status)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />{status}</label>) : <span className="text-xs text-slate-400">No statuses available</span>}</div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Created Date</legend>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">From<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">To<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
          </fieldset>
        </>
      }
    >
      {error && <p role="alert" className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      {loading ? <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">Loading clients...</p> : filtered.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm text-slate-500 dark:text-zinc-400">{clients.length ? 'No clients match these filters.' : 'No clients yet.'}</p>
          {!clients.length && <Link href="/dashboard/clients/new" className="mt-4 inline-flex btn-primary">Create your first client</Link>}
        </div>
      ) : view === 'kanban' ? (
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {statusOptions.map((status) => {
            const group = filtered.filter((client) => client.status === status)
            return <section key={status} className="min-h-36 rounded-lg bg-slate-50 p-3 dark:bg-[#09090B]">
              <h2 className="mb-2 flex items-center justify-between text-sm font-semibold capitalize">{status}<span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 dark:bg-[#18181B]">{group.length}</span></h2>
              <div className="space-y-2">{group.map((client) => <article key={client.id} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-[#27272A] dark:bg-[#111114]">
                <div className="flex items-center justify-between gap-2"><Link href={`/dashboard/clients/${client.id}`} className="truncate text-sm font-semibold hover:text-blue-700 dark:hover:text-blue-300">{client.name}</Link><span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{client.client_code || '—'}</span></div>
                <p className="mt-1 truncate text-xs text-slate-500 dark:text-zinc-400">{client.company || client.email}</p>
              </article>)}</div>
            </section>
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#18181B] dark:text-zinc-400">
              <tr><th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all visible clients" checked={filtered.length > 0 && filtered.every((client) => selected.includes(client.id))} onChange={selectVisible} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></th><th className="px-3 py-3">Client ID</th><th className="px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Company</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">
              {filtered.map((client) => <tr key={client.id} className="hover:bg-slate-50 dark:hover:bg-[#1A1A1E]">
                <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${client.name}`} checked={selected.includes(client.id)} onChange={() => toggleSelected(client.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></td>
                <td className="px-3 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{client.client_code || '—'}</span></td>
                <td className="px-3 py-3 font-semibold">{client.name}</td><td className="px-3 py-3 text-slate-600 dark:text-zinc-400">{client.email}</td><td className="px-3 py-3 text-slate-600 dark:text-zinc-400">{client.company || '—'}</td>
                <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass(client.status)}`}>{client.status}</span></td>
                <td className="whitespace-nowrap px-3 py-3"><Link href={`/dashboard/clients/${client.id}`} className="font-medium text-blue-700 hover:underline dark:text-blue-300">Edit</Link><button type="button" onClick={() => void handleDelete(client.id)} className="ml-3 font-medium text-red-600 hover:underline dark:text-red-400">Delete</button></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      )}
    </ModuleListShell>
  )
}
