'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

type Lead = { id: string; company: string; contact?: string; email?: string; phone?: string; deal_value?: number; stage?: string; status?: string; probability?: number; notes?: string; source?: string; created_at?: string }
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
    fetch(`${API_URL}/leads/${id}`, { headers })
      .then((r) => r.ok ? r.json() : null).then((data) => setLead(data?.error ? null : data))
      .catch(() => setLead(null)).finally(() => setLoading(false))
  }, [id])

  return <div className="min-h-screen bg-[#f6f7f9] px-6 py-8 sm:px-10">
    <Link href="/dashboard/sales/leads" className="text-sm font-medium text-blue-700 hover:text-blue-900">← All leads</Link>
    {loading ? <p className="mt-8 text-sm text-slate-500">Loading lead…</p> : !lead ? <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-8"><h1 className="text-xl font-semibold text-slate-900">Lead not found</h1><p className="mt-2 text-sm text-slate-500">This lead may have been removed or is unavailable.</p></section> : <>
      <header className="mt-6"><p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Sales lead</p><h1 className="text-3xl font-bold tracking-tight text-slate-900">{lead.company}</h1><p className="mt-2 text-slate-500">{lead.contact || 'Contact not provided'}</p></header>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ['Email', lead.email || '—'], ['Phone', lead.phone || '—'], ['Stage', (lead.stage || '—').split('_').join(' ')],
          ['Deal value', lead.deal_value == null ? '—' : new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(lead.deal_value)],
          ['Status', lead.status || '—'], ['Source', lead.source || '—'],
        ].map(([label, value]) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 font-semibold capitalize text-slate-900">{value}</p></div>)}
      </section>
      {lead.notes && <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-semibold text-slate-900">Notes</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{lead.notes}</p></section>}
    </>}
  </div>
}
