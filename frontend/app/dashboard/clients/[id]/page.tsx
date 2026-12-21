'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { api } from '../../../../lib/api'

type Client = {
  id: string
  client_code?: string
  name: string
  email: string
  phone?: string | null
  company?: string | null
  status: string
  notes?: string | null
}

type ClientForm = Pick<Client, 'name' | 'email' | 'status'> & {
  phone: string
  company: string
  notes: string
}

const EMPTY_FORM: ClientForm = { name: '', email: '', phone: '', company: '', status: 'active', notes: '' }

export default function EditClientPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [clientCode, setClientCode] = useState('')
  const [form, setForm] = useState<ClientForm>(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get<Client>(`/clients/${encodeURIComponent(id)}`)
      .then((client) => {
        if (!active) return
        setClientCode(client.client_code || '')
        setForm({
          name: client.name || '',
          email: client.email || '',
          phone: client.phone || '',
          company: client.company || '',
          status: client.status === 'lead' ? 'prospect' : client.status || 'active',
          notes: client.notes || '',
        })
      })
      .catch((loadError: Error) => {
        if (active) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [id])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.put(`/clients/${encodeURIComponent(id)}`, form)
      router.push('/dashboard/clients')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save client changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-8">
      <header className="mx-auto mb-6 max-w-3xl">
        <Link href="/dashboard/clients" className="text-sm font-medium text-blue-700 hover:underline dark:text-blue-300">← Back to clients</Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">Edit Client</h1>
          {clientCode && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{clientCode}</span>}
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Update the client profile and contact details.</p>
      </header>

      <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
        {loading ? <p className="text-sm text-slate-500 dark:text-zinc-400">Loading client…</p> : <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Name
              <input className="input mt-1" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label className="block text-sm font-medium">Email
              <input className="input mt-1" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            </label>
            <label className="block text-sm font-medium">Phone
              <input className="input mt-1" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            </label>
            <label className="block text-sm font-medium">Company
              <input className="input mt-1" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
            </label>
            <label className="block text-sm font-medium">Status
              <select className="input mt-1" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option value="active">Active</option><option value="inactive">Inactive</option><option value="prospect">Prospect</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium">Notes
            <textarea className="input mt-1" rows={4} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </label>
        </>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading || saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
          <Link href="/dashboard/clients" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
