'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../lib/api'
import { formatMoney, getWorkspaceCurrency, parseMoneyAmount } from '../../../lib/money'
import ModuleListShell, { type ListView } from '../components/ModuleListShell'

type Payment = { id: string; type: string; amount: number; currency?: string; client_code?: string; client_name?: string; project_code?: string; project_name?: string; date: string; due_date?: string | null; status: string; description?: string }

const paymentTypes = [
  { icon: '👥', label: 'Developer Payments', type: 'developer', link: '/dashboard/payments/developer' },
  { icon: '👤', label: 'Client Payments', type: 'client', link: '/dashboard/payments/client' },
  { icon: '🔌', label: 'API Payments', type: 'api', link: '/dashboard/payments/api' },
  { icon: '⚙️', label: 'Backend Payments', type: 'backend', link: '/dashboard/payments/backend' },
]

const statusClass = (status: string) => {
  if (status === 'paid') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
  if (status === 'overdue' || status === 'failed') return 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
  return 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
}

const getPaymentStatus = (payment: Payment) => payment.status === 'pending' && payment.due_date && payment.due_date < new Date().toISOString().slice(0, 10) ? 'overdue' : payment.status

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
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
    api.get<Payment[]>('/payments')
      .then(setPayments)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const statusOptions = useMemo(() => Array.from(new Set(payments.map(getPaymentStatus))).sort(), [payments])
  const currencyOptions = useMemo(() => Array.from(new Set(payments.map((payment) => payment.currency || getWorkspaceCurrency()))).sort(), [payments])
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return payments.filter((payment) => {
      const state = getPaymentStatus(payment)
      const matchesSearch = !term || [payment.type, payment.client_code, payment.client_name, payment.project_code, payment.project_name, payment.description, state].some((value) => value?.toLocaleLowerCase().includes(term))
      const date = payment.date?.slice(0, 10) || ''
      return matchesSearch && (!statuses.length || statuses.includes(state)) && (!currencies.length || currencies.includes(payment.currency || getWorkspaceCurrency())) && (!fromDate || date >= fromDate) && (!toDate || date <= toDate)
    })
  }, [currencies, fromDate, payments, search, statuses, toDate])

  const toggleSelected = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  const selectVisible = () => setSelected((current) => filtered.every((payment) => current.includes(payment.id))
    ? current.filter((id) => !filtered.some((payment) => payment.id === id))
    : Array.from(new Set([...current, ...filtered.map((payment) => payment.id)])))

  return (
    <ModuleListShell
      title="Payments"
      description="Review invoices, payment dates, and outstanding balances."
      createHref="/dashboard/payments/new"
      createLabel="Create Payment"
      search={search}
      onSearchChange={setSearch}
      view={view}
      onViewChange={setView}
      filters={
        <>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Filter by Status</legend>
            <div className="space-y-2">{statusOptions.map((status) => <label key={status} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" checked={statuses.includes(status)} onChange={() => setStatuses((current) => current.includes(status) ? current.filter((item) => item !== status) : [...current, status])} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{status}</label>)}</div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Currency</legend>
            <div className="space-y-2">{currencyOptions.map((currency) => <label key={currency} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={currencies.includes(currency)} onChange={() => setCurrencies((current) => current.includes(currency) ? current.filter((item) => item !== currency) : [...current, currency])} className="h-4 w-4 rounded border-slate-300 text-blue-600" />{currency}</label>)}</div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Payment Date</legend>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">From<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
            <label className="block text-xs text-slate-500 dark:text-zinc-400">To<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="input mt-1 w-full text-sm" /></label>
          </fieldset>
        </>
      }
    >
      {error && <p role="alert" className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 xl:grid-cols-4 dark:border-[#27272A]">
        {paymentTypes.map((card) => {
          const totals = payments.filter((payment) => payment.type.toLowerCase() === card.type).reduce<Record<string, number>>((sum, payment) => {
            const currency = payment.currency || getWorkspaceCurrency()
            sum[currency] = (sum[currency] || 0) + parseMoneyAmount(payment.amount)
            return sum
          }, {})
          return <Link key={card.type} href={card.link} className="rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 dark:border-[#27272A]"><div className="flex items-center justify-between gap-3"><span className="text-sm font-medium">{card.label}</span><span className="text-xl">{card.icon}</span></div><p className="mt-2 text-lg font-bold">{loading ? '—' : Object.entries(totals).map(([currency, total]) => formatMoney(total, currency)).join(' · ') || formatMoney(0, getWorkspaceCurrency())}</p></Link>
        })}
      </div>
      {loading ? <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">Loading payments...</p> : filtered.length === 0 ? <p className="p-10 text-center text-sm text-slate-500 dark:text-zinc-400">{payments.length ? 'No payments match these filters.' : 'No payment records yet.'}</p> : view === 'kanban' ? (
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {statusOptions.map((status) => {
            const group = filtered.filter((payment) => getPaymentStatus(payment) === status)
            return <section key={status} className="min-h-36 rounded-lg bg-slate-50 p-3 dark:bg-[#09090B]"><h2 className="mb-2 flex items-center justify-between text-sm font-semibold capitalize">{status}<span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 dark:bg-[#18181B]">{group.length}</span></h2><div className="space-y-2">{group.map((payment) => <Link key={payment.id} href={`/dashboard/payments/${payment.id}`} className="block rounded-lg border border-slate-200 bg-white p-3 hover:border-blue-300 dark:border-[#27272A] dark:bg-[#111114]"><div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold">{payment.type}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${statusClass(getPaymentStatus(payment))}`}>{getPaymentStatus(payment)}</span></div><p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{payment.client_code || payment.project_code || 'Unlinked'} · {payment.client_name || payment.project_name || ''}</p><p className="mt-2 font-bold">{formatMoney(payment.amount, payment.currency)}</p></Link>)}</div></section>
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#18181B] dark:text-zinc-400"><tr>
              <th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all visible payments" checked={filtered.length > 0 && filtered.every((payment) => selected.includes(payment.id))} onChange={selectVisible} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></th><th className="px-3 py-3">Type</th><th className="px-3 py-3">Client / Project</th><th className="px-3 py-3">Amount</th><th className="px-3 py-3">Payment / Due</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Invoice / Notes</th><th className="px-3 py-3">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">{filtered.map((payment) => <tr key={payment.id} className="hover:bg-slate-50 dark:hover:bg-[#1A1A1E]">
              <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${payment.type} payment`} checked={selected.includes(payment.id)} onChange={() => toggleSelected(payment.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" /></td>
              <td className="px-3 py-3 font-semibold">{payment.type}</td>
              <td className="px-3 py-3"><div className="flex flex-col gap-1">{payment.client_code && <span><span className="mr-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold dark:bg-zinc-800">{payment.client_code}</span><span className="text-xs">{payment.client_name}</span></span>}{payment.project_code && <span><span className="mr-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{payment.project_code}</span><span className="text-xs">{payment.project_name}</span></span>}{!payment.client_code && !payment.project_code && '—'}</div></td>
              <td className="px-3 py-3 font-bold">{formatMoney(payment.amount, payment.currency)}</td>
              <td className="px-3 py-3 text-xs text-slate-600 dark:text-zinc-400"><span className="block">{payment.date ? new Date(`${payment.date}T00:00:00`).toLocaleDateString() : '—'}</span>{payment.due_date && <span className="mt-1 block text-slate-500 dark:text-zinc-500">Due {new Date(`${payment.due_date}T00:00:00`).toLocaleDateString()}</span>}</td>
              <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass(getPaymentStatus(payment))}`}>{getPaymentStatus(payment)}</span></td>
              <td className="max-w-48 truncate px-3 py-3 text-xs text-slate-600 dark:text-zinc-400">{payment.description || '—'}</td>
              <td className="px-3 py-3"><Link href={`/dashboard/payments/${payment.id}`} className="font-medium text-blue-700 hover:underline dark:text-blue-300">Edit</Link></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
    </ModuleListShell>
  )
}
