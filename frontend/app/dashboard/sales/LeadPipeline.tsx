'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api, type LeadRecord } from '../../../lib/api'
import { formatMoney, getWorkspaceCurrency, parseMoneyAmount } from '../../../lib/money'

const STAGES = ['New Lead', 'Contacted', 'Proposal', 'Negotiation', 'Won', 'Lost'] as const
type PipelineStage = (typeof STAGES)[number]
type ViewMode = 'kanban' | 'list'

function getStage(lead: LeadRecord): PipelineStage {
  if (lead.status === 'closed_won') return 'Won'
  if (lead.status === 'closed_lost') return 'Lost'
  if (lead.stage === 'Discovery' || lead.stage === 'Contacted') return 'Contacted'
  if (lead.stage === 'Proposal') return 'Proposal'
  if (lead.stage === 'Negotiation') return 'Negotiation'
  return 'New Lead'
}

function pipelineUpdate(stage: PipelineStage) {
  if (stage === 'Won') return { stage: 'Closed', status: 'closed_won', probability: 100 }
  if (stage === 'Lost') return { stage: 'Closed', status: 'closed_lost', probability: 0 }
  if (stage === 'New Lead') return { stage: 'Qualification', status: 'active' }
  if (stage === 'Contacted') return { stage: 'Discovery', status: 'warm' }
  return { stage, status: 'active' }
}

function moneyTotals(leads: LeadRecord[]) {
  const totals = leads.reduce<Record<string, number>>((accumulator, lead) => {
    const currency = lead.currency || getWorkspaceCurrency()
    accumulator[currency] = (accumulator[currency] || 0) + parseMoneyAmount(lead.deal_value)
    return accumulator
  }, {})
  return Object.entries(totals).map(([currency, value]) => formatMoney(value, currency)).join(' · ') || formatMoney(0)
}

const stageStyles: Record<PipelineStage, string> = {
  'New Lead': 'border-slate-300 bg-slate-100 text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  Contacted: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300',
  Proposal: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300',
  Negotiation: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
  Won: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
  Lost: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300',
}

export default function LeadPipeline({ title = 'Leads & Pipeline' }: { title?: string }) {
  const [leads, setLeads] = useState<LeadRecord[]>([])
  const [view, setView] = useState<ViewMode>('kanban')
  const [loading, setLoading] = useState(true)
  const [busyLeadId, setBusyLeadId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const loadLeads = async () => {
    setError('')
    try {
      setLeads(await api.getLeads())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load sales leads.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadLeads()
  }, [])

  const wonCount = leads.filter((lead) => getStage(lead) === 'Won').length
  const stageCounts = useMemo(() => Object.fromEntries(STAGES.map((stage) => [stage, leads.filter((lead) => getStage(lead) === stage).length])) as Record<PipelineStage, number>, [leads])

  const moveLead = async (lead: LeadRecord, stage: PipelineStage) => {
    setBusyLeadId(lead.id)
    setError('')
    try {
      await api.updateLead(lead.id, pipelineUpdate(stage))
      setLeads((current) => current.map((item) => item.id === lead.id ? { ...item, ...pipelineUpdate(stage) } : item))
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update lead stage.')
    } finally {
      setBusyLeadId(null)
    }
  }

  const convertLead = async (lead: LeadRecord) => {
    setBusyLeadId(lead.id)
    setError('')
    try {
      const result = await api.convertLead(lead.id)
      setLeads((current) => current.map((item) => item.id === lead.id ? { ...item, client_id: String(result.client.id) } : item))
    } catch (convertError) {
      setError(convertError instanceof Error ? convertError.message : 'Unable to convert this lead to a client.')
    } finally {
      setBusyLeadId(null)
    }
  }

  const leadCard = (lead: LeadRecord) => {
    const stage = getStage(lead)
    return (
      <article key={lead.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/dashboard/sales/leads/${lead.id}`} className="truncate font-semibold text-slate-900 hover:text-blue-700 dark:text-zinc-100 dark:hover:text-blue-300">{lead.company}</Link>
            <p className="mt-1 truncate text-sm text-slate-500 dark:text-zinc-400">{lead.contact} · {lead.email}</p>
            {lead.client_code && <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">{lead.client_code}</span>}
          </div>
          <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${stageStyles[stage]}`}>{stage}</span>
        </div>
        <p className="mt-4 text-lg font-bold text-emerald-700 dark:text-emerald-400">{formatMoney(lead.deal_value, lead.currency)}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <label className="sr-only" htmlFor={`stage-${lead.id}`}>Move {lead.company} to a stage</label>
          <select id={`stage-${lead.id}`} className="input w-auto min-w-36 py-2 text-xs" value={stage} disabled={busyLeadId === lead.id} onChange={(event) => void moveLead(lead, event.target.value as PipelineStage)}>
            {STAGES.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          {lead.client_id ? (
            <Link href={`/dashboard/clients/${lead.client_id}`} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Client created</Link>
          ) : stage !== 'Lost' ? (
            <button type="button" disabled={busyLeadId === lead.id} onClick={() => void convertLead(lead)} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">Convert to Client</button>
          ) : null}
        </div>
      </article>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-8 lg:px-10">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-400">Sales workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Track every opportunity and move qualified leads into your client list.</p>
        </div>
        <div className="flex gap-2">
          <div role="group" aria-label="Pipeline view" className="flex rounded-lg border border-slate-200 bg-white p-1 dark:border-[#27272A] dark:bg-[#111114]">
            {(['kanban', 'list'] as const).map((mode) => <button key={mode} type="button" onClick={() => setView(mode)} aria-pressed={view === mode} className={`rounded-md px-3 py-2 text-sm font-medium capitalize ${view === mode ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-[#1A1A1E]'}`}>{mode}</button>)}
          </div>
          <Link href="/dashboard/sales/leads/new" className="btn-primary">Add Lead</Link>
        </div>
      </header>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          ['Total leads', leads.length.toString()],
          ['Open pipeline', moneyTotals(leads.filter((lead) => !['Won', 'Lost'].includes(getStage(lead))))],
          ['Deals won', wonCount.toString()],
        ].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#27272A] dark:bg-[#111114]"><p className="text-sm text-slate-500 dark:text-zinc-400">{label}</p><p className="mt-2 text-xl font-bold">{loading ? '—' : value}</p></div>)}
      </section>

      {loading ? <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-400">Loading leads…</p> : leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-[#3F3F46] dark:bg-[#111114]">
          <h2 className="font-semibold">Your pipeline is ready</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Add your first lead to start tracking opportunities.</p>
          <Link href="/dashboard/sales/leads/new" className="mt-4 inline-flex btn-primary">Create First Lead</Link>
        </div>
      ) : view === 'kanban' ? (
        <div className="grid gap-4 xl:grid-cols-6">
          {STAGES.map((stage) => (
            <section key={stage} className="min-w-0 rounded-xl bg-slate-100/80 p-3 dark:bg-[#111114]">
              <header className="mb-3 flex items-center justify-between gap-2 px-1">
                <h2 className="text-sm font-semibold">{stage}</h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 dark:bg-[#09090B] dark:text-zinc-400">{stageCounts[stage]}</span>
              </header>
              <div className="space-y-3">{leads.filter((lead) => getStage(lead) === stage).map(leadCard)}</div>
            </section>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-[#27272A] dark:bg-[#111114]">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-[#111114] dark:text-zinc-400"><tr>
              <th className="px-4 py-3">Client Code</th><th className="px-4 py-3">Company / Contact</th><th className="px-4 py-3">Deal value</th><th className="px-4 py-3">Stage</th><th className="px-4 py-3">Next follow-up</th><th className="px-4 py-3">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">{leads.map((lead) => {
              const stage = getStage(lead)
              return <tr key={lead.id}>
                <td className="px-4 py-3">{lead.client_code ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">{lead.client_code}</span> : <span className="text-xs text-slate-400">—</span>}</td>
                <td className="px-4 py-3"><Link href={`/dashboard/sales/leads/${lead.id}`} className="font-semibold hover:text-blue-700 dark:hover:text-blue-300">{lead.company}</Link><p className="text-xs text-slate-500 dark:text-zinc-400">{lead.contact} · {lead.email}</p></td>
                <td className="px-4 py-3 font-semibold">{formatMoney(lead.deal_value, lead.currency)}</td>
                <td className="px-4 py-3"><label className="sr-only" htmlFor={`list-stage-${lead.id}`}>Stage for {lead.company}</label><select id={`list-stage-${lead.id}`} className="input w-auto py-2" value={stage} disabled={busyLeadId === lead.id} onChange={(event) => void moveLead(lead, event.target.value as PipelineStage)}>{STAGES.map((option) => <option key={option} value={option}>{option}</option>)}</select></td>
                <td className="px-4 py-3 text-slate-500 dark:text-zinc-400">{lead.next_followup || '—'}</td>
                <td className="px-4 py-3">{lead.client_id ? <Link href={`/dashboard/clients/${lead.client_id}`} className="font-semibold text-emerald-700 dark:text-emerald-300">Client created</Link> : stage !== 'Lost' ? <button type="button" disabled={busyLeadId === lead.id} onClick={() => void convertLead(lead)} className="font-semibold text-blue-700 hover:underline disabled:opacity-50 dark:text-blue-300">Convert to Client</button> : '—'}</td>
              </tr>
            })}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
