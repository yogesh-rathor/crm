'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '../../../lib/api'
import { CURRENCY_OPTIONS, type CurrencyCode, getWorkspaceCurrency } from '../../../lib/money'

type Client = { id: string; client_code?: string; name: string; company?: string | null; email: string; phone?: string | null }
type Developer = { id: string; dev_code?: string; name: string }
type Project = {
  id: string
  name: string
  client_id: string
  status: string
  description?: string | null
  budget?: number | null
  progress?: number
  currency?: CurrencyCode
  start_date?: string | null
  end_date?: string | null
  assigned_developer_ids?: string[]
}

export default function ProjectForm({ projectId }: { projectId?: string }) {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [developers, setDevelopers] = useState<Developer[]>([])
  const [clientId, setClientId] = useState('')
  const [developerIds, setDeveloperIds] = useState<string[]>([])
  const [form, setForm] = useState({
    name: '',
    status: 'planning',
    description: '',
    budget: '',
    progress: '0',
    currency: 'INR' as CurrencyCode,
    start_date: '',
    end_date: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [loadedClients, loadedDevelopers, project] = await Promise.all([
          api.get<Client[]>('/clients'),
          api.get<Developer[]>('/developers'),
          projectId ? api.get<Project>(`/projects/${encodeURIComponent(projectId)}`) : Promise.resolve(null),
        ])
        if (!active) return
        setClients(loadedClients)
        setDevelopers(loadedDevelopers)
        if (project) {
          setClientId(project.client_id)
          setDeveloperIds(project.assigned_developer_ids || [])
          setForm({
            name: project.name,
            status: project.status === 'on_hold' ? 'delayed' : project.status,
            description: project.description || '',
            budget: project.budget == null ? '' : String(project.budget),
            progress: String(project.progress || 0),
            currency: project.currency || getWorkspaceCurrency(),
            start_date: project.start_date?.slice(0, 10) || '',
            end_date: project.end_date?.slice(0, 10) || '',
          })
        } else {
          setForm((currentForm) => ({ ...currentForm, currency: getWorkspaceCurrency() }))
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load project form data.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [projectId])

  const selectedClient = clients.find((client) => client.id === clientId)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const budget = form.budget.trim() ? Number(form.budget) : null
    const progress = form.progress.trim() ? Number(form.progress) : 0
    if (budget !== null && (!Number.isFinite(budget) || budget < 0)) {
      setError('Enter a valid non-negative budget.')
      return
    }
    if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
      setError('Progress must be a number from 0 to 100.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim(),
        client_id: clientId,
        developer_ids: developerIds,
        status: form.status,
        description: form.description.trim() || null,
        budget,
        progress: Math.round(progress),
        currency: form.currency,
        start_date: form.start_date.trim() || null,
        end_date: form.end_date.trim() || null,
      }
      if (projectId) await api.put(`/projects/${encodeURIComponent(projectId)}`, payload)
      else await api.post('/projects', payload)
      router.push('/dashboard/projects')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save project.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
      <header className="mx-auto mb-6 max-w-3xl">
        <h1 className="text-3xl font-bold">{projectId ? 'Edit Project' : 'Add New Project'}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Choose workspace records from the live directory.</p>
      </header>
      <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
        {loading ? <p className="text-sm text-slate-500 dark:text-zinc-400">Loading clients and developers…</p> : (
          <>
            <label className="block text-sm font-medium">Project name
              <input className="input mt-1" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label className="block text-sm font-medium">Client
              <select className="input mt-1" value={clientId} onChange={(event) => setClientId(event.target.value)} required>
                <option value="">Select a client…</option>
                {clients.map((client) => <option key={client.id} value={client.id}>{client.client_code || 'CLT'} — {client.name}{client.company ? ` (${client.company})` : ''}</option>)}
              </select>
            </label>
            {selectedClient && (
              <aside className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-900 dark:bg-blue-950/30">
                <p className="font-semibold">{selectedClient.client_code || 'Client'} — {selectedClient.name}</p>
                <p className="mt-1 text-slate-600 dark:text-zinc-300">{selectedClient.email}</p>
                <p className="text-slate-600 dark:text-zinc-300">{selectedClient.company || 'Company not provided'} · {selectedClient.phone || 'Phone not provided'}</p>
              </aside>
            )}
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Assigned developers</legend>
              {developers.length ? <div className="grid gap-2 sm:grid-cols-2">
                {developers.map((developer) => {
                  const checked = developerIds.includes(developer.id)
                  return <label key={developer.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 transition-colors ${checked ? 'border-blue-300 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-[#27272A] dark:bg-[#09090B] dark:hover:border-zinc-600'}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => setDeveloperIds((current) => event.target.checked
                        ? [...current, developer.id]
                        : current.filter((id) => id !== developer.id))}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{developer.dev_code || 'DEV'}</span>
                    <span aria-hidden="true" className="text-slate-400">—</span>
                    <span className="min-w-0 truncate text-sm font-medium">{developer.name}</span>
                  </label>
                })}
              </div> : <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:bg-[#09090B] dark:text-zinc-400">No developers available to assign.</p>}
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">Status
                <select className="input mt-1" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  <option value="planning">Planning</option><option value="in_progress">Active</option><option value="delayed">Delayed</option><option value="completed">Completed</option>
                </select>
              </label>
              <label className="block text-sm font-medium">Progress (%)
                <input className="input mt-1" type="number" min="0" max="100" step="1" value={form.progress} onChange={(event) => setForm({ ...form, progress: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Budget
                <input className="input mt-1" type="number" min="0" step="0.01" value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Budget currency
                <select className="input mt-1" value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value as CurrencyCode })}>
                  {CURRENCY_OPTIONS.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Start date<input className="input mt-1" type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} /></label>
              <label className="block text-sm font-medium">End date<input className="input mt-1" type="date" value={form.end_date} onChange={(event) => setForm({ ...form, end_date: event.target.value })} /></label>
            </div>
            <label className="block text-sm font-medium">Description<textarea className="input mt-1" rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          </>
        )}
        <div className="flex gap-3">
          <button type="submit" disabled={loading || saving} className="btn-primary disabled:opacity-50">{saving ? 'Saving…' : projectId ? 'Save Changes' : 'Create Project'}</button>
          <Link href="/dashboard/projects" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
