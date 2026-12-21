'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '../../../../lib/api'
import { getUserRole } from '../../../../lib/demoAuth'
import type { UserRole } from '../../../../lib/demoAuth'
import { formatMoney } from '../../../../lib/money'

type Client = { id: string; client_code?: string; name: string; company?: string | null }
type Project = { id: string; project_code?: string; name: string; client_id: string }
type Lead = { id: string; company: string; contact: string; currency?: string; deal_value?: number }
type TeamMember = { id: string; user_code?: string; full_name?: string | null; email: string; role: string }

export default function NewTaskPage() {
  const router = useRouter()
  const role = getUserRole()
  const [clients, setClients] = useState<Client[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [form, setForm] = useState({ title: '', description: '', client_id: '', project_id: '', lead_id: '', assigned_to: '', due_date: '', status: 'pending' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [loadedProjects, loadedMembers, loadedClients, loadedLeads] = await Promise.all([
          api.get<Project[]>('/task-projects'),
          api.get<TeamMember[]>('/team-members'),
          role === 'owner' || role === 'sales' ? api.get<Client[]>('/clients') : Promise.resolve([]),
          role === 'owner' || role === 'sales' ? api.get<Lead[]>('/leads') : Promise.resolve([]),
        ])
        if (!active) return
        setProjects(loadedProjects)
        setMembers(loadedMembers)
        setClients(loadedClients)
        setLeads(loadedLeads)
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load task options.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [role])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.post('/tasks', {
        ...form,
        client_id: form.client_id || null,
        project_id: form.project_id || null,
        lead_id: form.lead_id || null,
        assigned_to: form.assigned_to || null,
        due_date: form.due_date || null,
        assigned_role: members.find((member) => member.id === form.assigned_to)?.role || null,
      })
      router.push('/dashboard/tasks')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to create task.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
      <header><h1 className="text-3xl font-bold">Create Task</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Optionally link workspace records and assign a team member.</p></header>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
      {loading ? <p className="text-sm text-slate-500">Loading task options…</p> : <>
        <label className="block text-sm font-medium">Task title<input className="input mt-1" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
        <label className="block text-sm font-medium">Description<textarea className="input mt-1" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} /></label>
        {clients.length > 0 && <label className="block text-sm font-medium">Client<select className="input mt-1" value={form.client_id} onChange={(event) => setForm({ ...form, client_id: event.target.value })}><option value="">No client linked</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.client_code || 'CLT'} — {client.name}{client.company ? ` (${client.company})` : ''}</option>)}</select></label>}
        <label className="block text-sm font-medium">Project<select className="input mt-1" value={form.project_id} onChange={(event) => setForm({ ...form, project_id: event.target.value })}><option value="">No project linked</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.project_code || 'PRJ'} — {project.name}</option>)}</select></label>
        {leads.length > 0 && <label className="block text-sm font-medium">Lead<select className="input mt-1" value={form.lead_id} onChange={(event) => setForm({ ...form, lead_id: event.target.value })}><option value="">No lead linked</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.company} — {lead.contact} ({formatMoney(lead.deal_value, lead.currency)})</option>)}</select></label>}
        <label className="block text-sm font-medium">Assign to<select className="input mt-1" value={form.assigned_to} onChange={(event) => setForm({ ...form, assigned_to: event.target.value })}><option value="">Unassigned</option>{members.map((member) => <option key={member.id} value={member.id}>{member.user_code || member.role.toUpperCase()} — {member.full_name || member.email} ({member.role})</option>)}</select></label>
        <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Due date<input className="input mt-1" type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></label><label className="block text-sm font-medium">Status<select className="input mt-1" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></label></div>
      </>}
      <div className="flex gap-3"><button className="btn-primary" disabled={loading || saving}>{saving ? 'Saving…' : 'Create Task'}</button><Link href="/dashboard/tasks" className="btn-secondary">Cancel</Link></div>
    </form>
  </div>
}
