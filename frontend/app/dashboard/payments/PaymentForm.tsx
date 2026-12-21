'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { api } from '../../../lib/api'
import { CURRENCY_OPTIONS, type CurrencyCode, formatMoney, getWorkspaceCurrency, parseMoneyAmount } from '../../../lib/money'

type Client = { id: string; client_code?: string; name: string; company?: string | null }
type Project = { id: string; project_code?: string; client_id: string; name: string; budget?: number | null; currency?: CurrencyCode }
type Payment = { id: string; type: string; amount: number; currency?: CurrencyCode; client_id?: string | null; project_id?: string | null; date: string; due_date?: string | null; status: string; description?: string }

export default function PaymentForm({ paymentId }: { paymentId?: string }) {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [clientId, setClientId] = useState('')
  const [projectId, setProjectId] = useState('')
  const [form, setForm] = useState({ description: '', amount: '', type: 'client', currency: 'INR' as CurrencyCode, date: new Date().toISOString().slice(0, 10), due_date: '', status: 'pending' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [loadedClients, loadedProjects, loadedPayments, current] = await Promise.all([
          api.get<Client[]>('/clients'),
          api.get<Project[]>('/projects'),
          api.get<Payment[]>('/payments'),
          paymentId ? api.get<Payment>(`/payments/${encodeURIComponent(paymentId)}`) : Promise.resolve(null),
        ])
        if (!active) return
        setClients(loadedClients)
        setProjects(loadedProjects)
        setPayments(loadedPayments)
        if (current) {
          setClientId(current.client_id || '')
          setProjectId(current.project_id || '')
          setForm({
            description: current.description || '',
            amount: String(current.amount ?? ''),
            type: current.type || 'client',
            currency: current.currency || getWorkspaceCurrency(),
            date: current.date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
            due_date: current.due_date?.slice(0, 10) || '',
            status: current.status || 'pending',
          })
        } else {
          setForm((currentForm) => ({ ...currentForm, currency: getWorkspaceCurrency() }))
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load payment form data.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [paymentId])

  const selectedProject = projects.find((project) => project.id === projectId)
  const filteredProjects = useMemo(() => projects.filter((project) => !clientId || project.client_id === clientId), [projects, clientId])
  const paidOnProject = payments
    .filter((payment) => payment.project_id === projectId && payment.currency === form.currency && payment.status === 'paid' && payment.id !== paymentId)
    .reduce((total, payment) => total + parseMoneyAmount(payment.amount), 0)
  const remaining = selectedProject?.budget == null ? null : parseMoneyAmount(selectedProject.budget) - paidOnProject

  const changeClient = (nextClientId: string) => {
    setClientId(nextClientId)
    if (projectId && !projects.some((project) => project.id === projectId && project.client_id === nextClientId)) setProjectId('')
  }
  const changeProject = (nextProjectId: string) => {
    setProjectId(nextProjectId)
    const project = projects.find((item) => item.id === nextProjectId)
    if (project) {
      setClientId(project.client_id)
      if (project.currency) setForm((current) => ({ ...current, currency: project.currency || 'INR' }))
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
        client_id: clientId || null,
        project_id: projectId || null,
      }
      if (paymentId) await api.put(`/payments/${encodeURIComponent(paymentId)}`, payload)
      else await api.post('/payments', payload)
      router.push('/dashboard/payments')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save payment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
      <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
        <header><h1 className="text-3xl font-bold">{paymentId ? 'Edit Payment' : 'Add Payment'}</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Link the payment to a client and project.</p></header>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
        {loading ? <p className="text-sm text-slate-500">Loading clients and projects…</p> : (
          <>
            <label className="block text-sm font-medium">Client
              <select className="input mt-1" value={clientId} onChange={(event) => changeClient(event.target.value)}>
                <option value="">Select a client…</option>
                {clients.map((client) => <option key={client.id} value={client.id}>{client.client_code || 'CLT'} — {client.name}{client.company ? ` (${client.company})` : ''}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Project
              <select className="input mt-1" value={projectId} onChange={(event) => changeProject(event.target.value)}>
                <option value="">No project selected</option>
                {filteredProjects.map((project) => <option key={project.id} value={project.id}>{project.project_code || 'PRJ'} — {project.name}</option>)}
              </select>
            </label>
            {selectedProject && <aside className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-900 dark:bg-blue-950/30">
              <p>Project budget: <strong>{formatMoney(selectedProject.budget, selectedProject.currency)}</strong></p>
              <p className="mt-1">Remaining balance ({form.currency}): <strong>{formatMoney(remaining, form.currency)}</strong></p>
              {selectedProject.currency !== form.currency && <p className="mt-2 text-amber-700 dark:text-amber-300">Payment currency differs from the project budget; no exchange conversion is applied.</p>}
            </aside>}
            <label className="block text-sm font-medium">Description<input className="input mt-1" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">Payment type
                <select className="input mt-1" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                  <option value="client">Client</option><option value="developer">Developer</option><option value="api">API</option><option value="backend">Backend</option><option value="Other">Other</option>
                </select>
              </label>
              <label className="block text-sm font-medium">Status
                <select className="input mt-1" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="pending">Pending</option><option value="paid">Paid</option></select>
              </label>
              <label className="block text-sm font-medium">Amount<input className="input mt-1" type="number" min="0" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required /></label>
              <label className="block text-sm font-medium">Currency
                <select className="input mt-1" value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value as CurrencyCode })}>{CURRENCY_OPTIONS.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}</select>
              </label>
              <label className="block text-sm font-medium">Payment date<input className="input mt-1" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></label>
              <label className="block text-sm font-medium">Due date<input className="input mt-1" type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></label>
            </div>
          </>
        )}
        <div className="flex gap-3"><button className="btn-primary" disabled={saving || loading}>{saving ? 'Saving…' : 'Save Payment'}</button><Link href="/dashboard/payments" className="btn-secondary">Cancel</Link></div>
      </form>
    </div>
  )
}
