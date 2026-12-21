'use client'

import Link from 'next/link'
import { useState } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function LeadsImportPage() {
  const [message, setMessage] = useState('')
  const handleExport = async () => {
    setMessage('')
    try {
      const token = localStorage.getItem('auth_token')
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
      const response = await fetch(`${API_URL}/leads`, { headers })
      if (!response.ok) throw new Error('Could not load leads')
      const leads = await response.json()
      const rows = Array.isArray(leads) ? leads : []
      if (!rows.length) { setMessage('There are no leads to export yet.'); return }
      const columns = ['company', 'contact_name', 'email', 'phone', 'deal_value', 'stage', 'status', 'notes']
      const csv = [columns.join(','), ...rows.map((row: Record<string, unknown>) => columns.map((key) => `"${String(row[key] ?? '').split('"').join('""')}"`).join(','))].join('\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a'); link.href = url; link.download = 'leads.csv'; link.click(); URL.revokeObjectURL(url)
      setMessage(`${rows.length} lead${rows.length === 1 ? '' : 's'} exported.`)
    } catch { setMessage('Could not export leads. Please try again.') }
  }

  return <div className="min-h-screen bg-[#f6f7f9] px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Sales</p>
    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">Lead import & export</h1>
    <p className="mt-2 text-slate-500 dark:text-zinc-400">Move your real lead records in and out of the workspace.</p>
    {message && <p role="status" className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-300">{message}</p>}
    <div className="mt-8 grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]"><h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">Import leads</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">Spreadsheet import is not connected yet. Add individual leads from the leads page; uploaded files will not be marked as imported until they are saved to your records.</p><Link href="/dashboard/sales/leads" className="mt-5 inline-flex btn-secondary">Go to leads</Link></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]"><h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">Export leads</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">Download current lead records as a CSV file.</p><button onClick={handleExport} className="mt-5 btn-primary">Download CSV</button></section>
    </div>
  </div>
}
