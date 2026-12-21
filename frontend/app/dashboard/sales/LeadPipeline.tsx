'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api, type LeadRecord } from '../../../lib/api'
import { formatMoney, getWorkspaceCurrency, parseMoneyAmount } from '../../../lib/money'
import ModuleListShell, { type ListView } from '../components/ModuleListShell'

const STAGES = ['New Lead', 'Contacted', 'Proposal', 'Negotiation', 'Won', 'Lost'] as const
type PipelineStage = (typeof STAGES)[number]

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
  const [view, setView] = useState<ListView>('list')
  const [loading, setLoading] = useState(true)
  const [busyLeadId, setBusyLeadId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [currencies, setCurrencies] = useState<string[]>([])
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selected, setSelected] = useState<string[]>([])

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

  useEffect(() => { void loadLeads() }, [])

  const wonCount = leads.filter((lead) => getStage(lead) === 'Won').length
  const currenciesAvailable = useMemo(() => Array.from(new Set(leads.map((lead) => lead.currency || getWorkspaceCurrency()))).sort(), [leads])
  const stageCounts = useMemo(() => Object.fromEntries(STAGES.map((stage) => [stage, leads.filter((lead) => getStage(lead) === stage).length])) as Record<PipelineStage, number>, [leads])
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return leads.filter((lead) => {
      const stage = getStage(lead)
      const matchesSearch = !term || [lead.company, lead.contact, lead.email, lead.phone, lead.client_code, lead.source].some((value) => value?.toLocaleLowerCase().includes(term))
      const created = lead.created_at?.slice(0, 10) || ''
      return matchesSearch && (!stages.length || stages.includes(stage)) && (!currencies.length || currencies.includes(lead.currency || getWorkspaceCurrency())) && (!fromDate || created >= fromDate) && (!toDate || created <= toDate)
    })
  }, [currencies, fromDate, leads, search, stages, toDate])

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
      setLeads((current) => current.map((item) => item.id === lead.id ? { ...item, client_id: String(result.client.id), client_code: String(result.client.client_code || item.client_code || '') } : item))
    } catch (convertError) {
      setError(convertError instanceof Error ? convertError.message : 'Unable to convert this lead to a client.')
    } finally {
      setBusyLeadId(null)
    }
  }

  const deleteLead = async (lead: LeadRecord) => {
    if (!confirm(`Delete the lead for ${lead.company}?`)) return
    try {
      await api.deleteLead(lead.id)
      setLeads((current) => current.filter((item) => item.id !== lead.id))
      setSelected((current) => current.filter((id) => id !== lead.id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete this lead.')
    }
  }

  const toggleSelected = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  const selectVisible = () => setSelected((current) => filtered.every((lead) => current.includes(lead.id))
    ? current.filter((id) => !filtered.some((lead) => lead.id === id))
    : Array.from(new Set([...current, ...filtered.map((lead) => lead.id)])))

  const leadCard = (lead: LeadRecord) => {
    const stage = getStage(lead)
    return <article key={lead.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><Link href={`/dashboard/sales/leads/${lead.id}`} className="truncate text-sm font-semibold text-slate-900 hover:text-blue-700 dark:text-zinc-100 dark:hover:text-blue-300">{lead.company}</Link><p className="mt-1 truncate text-xs text-slate-500 dark:text-zinc-400">{lead.contact} · {lead.email}</p></div><span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stageStyles[stage]}`}>{stage}</span></div>
      {lead.client_code && <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">{lead.client_code}</span>}
      <p className="mt-3 text-base font-bold text-emerald-700 dark:text-emerald-400">{formatMoney(lead.deal_value, lead.currency)}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <label className="sr-only" htmlFor={`stage-${lead.id}`}>Move {lead.company} to a stage</label>
        <select id={`stage-${lead.id}`} className="input w-auto min-w-32 py-1.5 text-xs" value={stage} disabled={busyLeadId === lead.id} onChange={(event) => void moveLead(lead, event.target.value as PipelineStage)}>{STAGES.map((option) => <option key={option} value={option}>{option}</option>)}</select>
        {lead.client_id ? <Link href={`/dashboard/clients/${lead.client_id}`} className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Client created</Link> : stage !== 'Lost' ? <button type="button" disabled={busyLeadId === lead.id} onClick={() => void convertLead(lead)} className="rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">Convert</button> : null}
      </div>
    </article>
  }

  return (
    <ModuleListShell
      title={title}
      description="Track opportunities and move qualified leads into your client list."
      createHref="/dashboard/sales/leads/new"
      createLabel="Create Lead"
      search={search}
      onSearchChange={setSearch}
      view={view}
      onViewChange={setView}
      filters={
        <>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Filter by Stage</legend>
            <div className="space-y-2">{STAGES.map((stage) => <label key={stage} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={stages.includes(stage)} onChange={() => setStages((current) => current.includes(stage) ? current.filter((item) => item !== stage) : [...current, stage])} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{stage}</label>)}</div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Currency</legend>
            <div className="space-y-2">{currenciesAvailable.map((currency) => <label key={currency} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={currencies.includes(currency)} onChange={() => setCurrencies((current) => current.includes(currency) ? current.filter((item) => item !== currency) : [...current, currency])} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{currency}</label>)}</div>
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
      <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-3 dark:border-[#27272A]">
        {[['Total leads', leads.length.toString()], ['Open pipeline', moneyTotals(leads.filter((lead) => !['Won', 'Lost'].includes(getStage(lead))))], ['Deals won', wonCount.toString()]].map(([label, value]) => <div key={label} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#27272A] dark:bg-[#09090B]"><p className="text-xs text-slate-500 dark:text-zinc-400">{label}</p><p className="mt-1 text-lg font-bold">{loading ? '—' : value}</p></div>)}
      </div>
      {loading ? <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">Loading leads...</p> : filtered.length === 0 ? <div className="p-10 text-center"><p className="text-sm text-slate-500 dark:text-zinc-400">{leads.length ? 'No leads match these filters.' : 'Your pipeline is ready. Create a lead to start tracking opportunities.'}</p>{!leads.length && <Link href="/dashboard/sales/leads/new" className="mt-4 inline-flex btn-primary">Create First Lead</Link>}</div> : view === 'kanban' ? (
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {STAGES.map((stage) => {
            const group = filtered.filter((lead) => getStage(lead) === stage)
            return <section key={stage} className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-[#09090B]"><h2 className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold">{stage}<span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 dark:bg-[#18181B]">{stageCounts[stage]}</span></h2><div className="space-y-2">{group.map(leadCard)}</div></section>
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#18181B] dark:text-zinc-400"><tr>
              <th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all visible leads" checked={filtered.length > 0 && filtered.every((lead) => selected.includes(lead.id))} onChange={selectVisible} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></th><th className="px-3 py-3">Client ID</th><th className="px-3 py-3">Company / Contact</th><th className="px-3 py-3">Deal Value</th><th className="px-3 py-3">Stage</th><th className="px-3 py-3">Next Follow-up</th><th className="px-3 py-3">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">{filtered.map((lead) => {
              const stage = getStage(lead)
              return <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-[#1A1A1E]">
                <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${lead.company}`} checked={selected.includes(lead.id)} onChange={() => toggleSelected(lead.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></td>
                <td className="px-3 py-3">{lead.client_code ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">{lead.client_code}</span> : <span className="text-xs text-slate-400">—</span>}</td>
                <td className="px-3 py-3"><Link href={`/dashboard/sales/leads/${lead.id}`} className="font-semibold hover:text-blue-700 dark:hover:text-blue-300">{lead.company}</Link><p className="text-xs text-slate-500 dark:text-zinc-400">{lead.contact} · {lead.email}</p></td>
                <td className="px-3 py-3 font-semibold">{formatMoney(lead.deal_value, lead.currency)}</td>
                <td className="px-3 py-3"><label className="sr-only" htmlFor={`list-stage-${lead.id}`}>Stage for {lead.company}</label><select id={`list-stage-${lead.id}`} className="input w-auto py-1.5 text-xs" value={stage} disabled={busyLeadId === lead.id} onChange={(event) => void moveLead(lead, event.target.value as PipelineStage)}>{STAGES.map((option) => <option key={option} value={option}>{option}</option>)}</select></td>
                <td className="px-3 py-3 text-xs text-slate-500 dark:text-zinc-400">{lead.next_followup || '—'}</td>
                <td className="whitespace-nowrap px-3 py-3">{lead.client_id ? <Link href={`/dashboard/clients/${lead.client_id}`} className="font-semibold text-emerald-700 dark:text-emerald-300">Client created</Link> : stage !== 'Lost' ? <button type="button" disabled={busyLeadId === lead.id} onClick={() => void convertLead(lead)} className="font-semibold text-blue-700 hover:underline disabled:opacity-50 dark:text-blue-300">Convert</button> : null}<Link href={`/dashboard/sales/leads/${lead.id}`} className="ml-3 font-medium text-slate-600 hover:underline dark:text-zinc-300">Edit</Link><button type="button" onClick={() => void deleteLead(lead)} className="ml-3 font-medium text-red-600 hover:underline dark:text-red-400">Delete</button></td>
              </tr>
            })}</tbody>
          </table>
        </div>
      )}
    </ModuleListShell>
  )
}
