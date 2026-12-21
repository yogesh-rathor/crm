'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '../../../../../lib/api'
import { CURRENCY_OPTIONS, type CurrencyCode, formatMoney, getWorkspaceCurrency } from '../../../../../lib/money'

type Client = { id: string; client_code?: string; name: string; company?: string | null }
type Project = { id: string; project_code?: string; name: string; client_id: string }
type Lead = { id: string; company: string; contact: string; email?: string; deal_value?: number; currency?: CurrencyCode }
type TeamMember = { id: string; user_code?: string; full_name?: string | null; email: string; role: string }

export default function NewFollowUpPage() {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [form, setForm] = useState({
    client_id: '', project_id: '', lead_id: '', assigned_to: '', company: '', contact: '',
    due_date: '', type: 'Call', notes: '', priority: 'medium', deal_value: '', currency: 'INR' as CurrencyCode,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get<Client[]>('/clients'),
      api.get<Project[]>('/task-projects'),
      api.get<Lead[]>('/leads'),
      api.get<TeamMember[]>('/team-members'),
    ]).then(([loadedClients, loadedProjects, loadedLeads, loadedMembers]) => {
      if (!active) return
      setClients(loadedClients)
      setProjects(loadedProjects)
      setLeads(loadedLeads)
      setMembers(loadedMembers)
      setForm((current) => ({ ...current, currency: getWorkspaceCurrency() }))
    }).catch((loadError: Error) => {
      if (active) setError(loadError.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const selectLead = (leadId: string) => {
    const lead = leads.find((item) => item.id === leadId)
    setForm((current) => ({
      ...current,
      lead_id: leadId,
      company: lead?.company || current.company,
      contact: lead?.contact || current.contact,
      deal_value: lead?.deal_value == null ? current.deal_value : String(lead.deal_value),
      currency: lead?.currency || current.currency,
    }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.post('/followups', {
        ...form,
        client_id: form.client_id || null,
        project_id: form.project_id || null,
        lead_id: form.lead_id || null,
        assigned_to: form.assigned_to || null,
        assigned_role: members.find((member) => member.id === form.assigned_to)?.role || null,
        deal_value: form.deal_value || null,
      })
      router.push('/dashboard/sales/follow-ups')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to create follow-up.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
      <header><h1 className="text-3xl font-bold">Schedule Follow-up</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Link the follow-up to workspace records and assign an owner.</p></header>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
      {loading ? <p className="text-sm text-slate-500">Loading follow-up options…</p> : <>
        <label className="block text-sm font-medium">Lead<select className="input mt-1" value={form.lead_id} onChange={(event) => selectLead(event.target.value)}><option value="">No lead linked</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.company} — {lead.contact} ({formatMoney(lead.deal_value, lead.currency)})</option>)}</select></label>
        <label className="block text-sm font-medium">Client<select className="input mt-1" value={form.client_id} onChange={(event) => setForm({ ...form, client_id: event.target.value })}><option value="">No client linked</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.client_code || 'CLT'} — {client.name}{client.company ? ` (${client.company})` : ''}</option>)}</select></label>
        <label className="block text-sm font-medium">Project<select className="input mt-1" value={form.project_id} onChange={(event) => setForm({ ...form, project_id: event.target.value })}><option value="">No project linked</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.project_code || 'PRJ'} — {project.name}</option>)}</select></label>
        <label className="block text-sm font-medium">Assign to<select className="input mt-1" value={form.assigned_to} onChange={(event) => setForm({ ...form, assigned_to: event.target.value })}><option value="">Unassigned</option>{members.map((member) => <option key={member.id} value={member.id}>{member.user_code || member.role.toUpperCase()} — {member.full_name || member.email} ({member.role})</option>)}</select></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">Company<input className="input mt-1" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} required /></label>
          <label className="block text-sm font-medium">Contact<input className="input mt-1" value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} required /></label>
          <label className="block text-sm font-medium">Due date<input className="input mt-1" type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} required /></label>
          <label className="block text-sm font-medium">Type<select className="input mt-1" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option>Call</option><option>Email</option><option>Meeting</option></select></label>
          <label className="block text-sm font-medium">Priority<select className="input mt-1" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
          <label className="block text-sm font-medium">Deal value<input className="input mt-1" type="number" min="0" step="0.01" value={form.deal_value} onChange={(event) => setForm({ ...form, deal_value: event.target.value })} /></label>
          <label className="block text-sm font-medium">Currency<select className="input mt-1" value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value as CurrencyCode })}>{CURRENCY_OPTIONS.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}</select></label>
        </div>
        <label className="block text-sm font-medium">Notes<textarea className="input mt-1" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows={3} required /></label>
      </>}
      <div className="flex gap-3"><button className="btn-primary" disabled={saving || loading}>{saving ? 'Saving…' : 'Create Follow-up'}</button><Link href="/dashboard/sales/follow-ups" className="btn-secondary">Cancel</Link></div>
    </form>
  </div>
}
