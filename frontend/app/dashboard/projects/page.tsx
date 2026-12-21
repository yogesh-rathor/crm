'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../lib/api'
import { getUserRole } from '../../../lib/demoAuth'
import { formatMoney } from '../../../lib/money'
import ModuleListShell, { type ListView } from '../components/ModuleListShell'

interface Project {
  id: string
  project_code?: string
  client_code?: string
  client_name?: string
  name: string
  client_id: string
  status: string
  progress?: number
  budget: number | null
  currency?: string
  start_date?: string
  end_date?: string
  created_at?: string
  assigned_developers?: { id: string; dev_code?: string; name: string }[]
}

const statusClass = (status: string) => {
  if (status === 'completed') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
  if (status === 'in_progress' || status === 'active') return 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
  if (status === 'delayed' || status === 'on_hold') return 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
  return 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [userRole] = useState(getUserRole)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [view, setView] = useState<ListView>('list')
  const [statuses, setStatuses] = useState<string[]>([])
  const [currencies, setCurrencies] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    api.get<Project[]>('/projects')
      .then(setProjects)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const statusOptions = useMemo(() => Array.from(new Set(projects.map((project) => project.status).filter(Boolean))).sort(), [projects])
  const currencyOptions = useMemo(() => Array.from(new Set(projects.map((project) => project.currency || 'INR'))).sort(), [projects])
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return projects.filter((project) => {
      const developers = project.assigned_developers?.map((developer) => `${developer.dev_code || ''} ${developer.name}`).join(' ') || ''
      const matchesSearch = !term || [project.project_code, project.name, project.client_code, project.client_name, project.status, developers].some((value) => value?.toLocaleLowerCase().includes(term))
      const projectDate = project.end_date || project.start_date || project.created_at?.slice(0, 10) || ''
      return matchesSearch && (!statuses.length || statuses.includes(project.status)) && (!currencies.length || currencies.includes(project.currency || 'INR')) && (!fromDate || projectDate >= fromDate) && (!toDate || projectDate <= toDate)
    })
  }, [currencies, fromDate, projects, search, statuses, toDate])

  const toggleOption = (options: string[], setOptions: (value: string[]) => void, value: string) => setOptions(options.includes(value) ? options.filter((item) => item !== value) : [...options, value])
  const toggleSelected = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  const selectVisible = () => setSelected((current) => filtered.every((project) => current.includes(project.id))
    ? current.filter((id) => !filtered.some((project) => project.id === id))
    : Array.from(new Set([...current, ...filtered.map((project) => project.id)])))

  const handleDelete = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return
    try {
      await api.delete(`/projects/${projectId}`)
      setProjects((current) => current.filter((project) => project.id !== projectId))
      setSelected((current) => current.filter((id) => id !== projectId))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete project')
    }
  }

  const projectCard = (project: Project) => (
    <article key={project.id} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-[#27272A] dark:bg-[#111114]">
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><Link href={userRole === 'owner' ? `/dashboard/projects/${project.id}` : '/dashboard/projects'} className="truncate text-sm font-semibold hover:text-blue-700 dark:hover:text-blue-300">{project.name}</Link><p className="mt-1 truncate text-xs text-slate-500 dark:text-zinc-400">{project.client_code || '—'} · {project.client_name || 'Client'}</p></div><span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{project.project_code || '—'}</span></div>
      <div className="mt-3 flex items-center justify-between gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusClass(project.status)}`}>{project.status.replace(/_/g, ' ')}</span><span className="text-xs font-semibold">{project.budget != null ? formatMoney(project.budget, project.currency) : '—'}</span></div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-[#27272A]"><div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, Math.max(0, project.progress || 0))}%` }} /></div>
    </article>
  )

  return (
    <ModuleListShell
      title="Projects"
      description="Track delivery, client budgets, and developer assignments."
      createHref={userRole === 'owner' ? '/dashboard/projects/new' : undefined}
      createLabel="Create Project"
      search={search}
      onSearchChange={setSearch}
      view={view}
      onViewChange={setView}
      filters={
        <>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Filter by Status</legend>
            <div className="space-y-2">{statusOptions.map((status) => <label key={status} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" checked={statuses.includes(status)} onChange={() => toggleOption(statuses, setStatuses, status)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{status.replace(/_/g, ' ')}</label>)}</div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Currency</legend>
            <div className="space-y-2">{currencyOptions.map((currency) => <label key={currency} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={currencies.includes(currency)} onChange={() => toggleOption(currencies, setCurrencies, currency)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{currency}</label>)}</div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Date</legend>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">From<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">To<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
          </fieldset>
        </>
      }
    >
      {error && <p role="alert" className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      {loading ? <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">Loading projects...</p> : filtered.length === 0 ? (
        <div className="p-10 text-center"><p className="text-sm text-slate-500 dark:text-zinc-400">{projects.length ? 'No projects match these filters.' : userRole === 'developer' ? 'No projects are assigned to you yet.' : 'No projects yet.'}</p>{userRole === 'owner' && !projects.length && <Link href="/dashboard/projects/new" className="mt-4 inline-flex btn-primary">Create your first project</Link>}</div>
      ) : view === 'kanban' ? (
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {statusOptions.map((status) => {
            const group = filtered.filter((project) => project.status === status)
            return <section key={status} className="min-h-36 rounded-lg bg-slate-50 p-3 dark:bg-[#09090B]"><h2 className="mb-2 flex items-center justify-between text-sm font-semibold capitalize">{status.replace(/_/g, ' ')}<span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 dark:bg-[#18181B]">{group.length}</span></h2><div className="space-y-2">{group.map(projectCard)}</div></section>
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#18181B] dark:text-zinc-400">
              <tr><th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all visible projects" checked={filtered.length > 0 && filtered.every((project) => selected.includes(project.id))} onChange={selectVisible} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></th><th className="px-3 py-3">Project ID</th><th className="px-3 py-3">Project / Client</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Budget</th><th className="px-3 py-3">Progress</th><th className="px-3 py-3">Developers</th><th className="px-3 py-3">Due Date</th><th className="px-3 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">
              {filtered.map((project) => <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-[#1A1A1E]">
                <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${project.name}`} checked={selected.includes(project.id)} onChange={() => toggleSelected(project.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></td>
                <td className="px-3 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{project.project_code || '—'}</span></td>
                <td className="px-3 py-3"><span className="font-semibold">{project.name}</span><span className="mt-1 block text-xs text-slate-500 dark:text-zinc-400"><span className="mr-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-zinc-800">{project.client_code || '—'}</span>{project.client_name || project.client_id}</span></td>
                <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass(project.status)}`}>{project.status.replace(/_/g, ' ')}</span></td>
                <td className="px-3 py-3 font-semibold">{project.budget != null ? formatMoney(project.budget, project.currency) : '—'}</td>
                <td className="px-3 py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-[#27272A]"><div className="h-full bg-blue-600" style={{ width: `${Math.min(100, Math.max(0, project.progress || 0))}%` }} /></div><span className="text-xs text-slate-500 dark:text-zinc-400">{project.progress || 0}%</span></div></td>
                <td className="px-3 py-3"><div className="flex max-w-48 flex-wrap gap-1">{project.assigned_developers?.length ? project.assigned_developers.map((developer) => <span key={developer.id} title={developer.name} className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">{developer.dev_code || developer.name}</span>) : <span className="text-xs text-slate-400">Unassigned</span>}</div></td>
                <td className="px-3 py-3 text-xs text-slate-600 dark:text-zinc-400">{project.end_date ? new Date(`${project.end_date}T00:00:00`).toLocaleDateString() : '—'}</td>
                <td className="whitespace-nowrap px-3 py-3">{userRole === 'owner' ? <><Link href={`/dashboard/projects/${project.id}`} className="font-medium text-blue-700 hover:underline dark:text-blue-300">Edit</Link><button type="button" onClick={() => void handleDelete(project.id)} className="ml-3 font-medium text-red-600 hover:underline dark:text-red-400">Delete</button></> : <Link href="/dashboard/projects/progress" className="font-medium text-blue-700 hover:underline dark:text-blue-300">Progress</Link>}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      )}
    </ModuleListShell>
  )
}
