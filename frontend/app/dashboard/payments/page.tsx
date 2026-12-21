'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '../../../lib/api'
import { formatMoney, getWorkspaceCurrency, parseMoneyAmount } from '../../../lib/money'

type Payment = { id: string; type: string; amount: number; currency?: string; client_code?: string; client_name?: string; project_code?: string; project_name?: string; date: string; due_date?: string | null; status: string; description?: string }

const paymentTypes = [
  { icon: '👥', label: 'Developer Payments', type: 'developer', link: '/dashboard/payments/developer' },
  { icon: '👤', label: 'Client Payments', type: 'client', link: '/dashboard/payments/client' },
  { icon: '🔌', label: 'API Payments', type: 'api', link: '/dashboard/payments/api' },
  { icon: '⚙️', label: 'Backend Payments', type: 'backend', link: '/dashboard/payments/backend' },
]

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const paymentStatus = (payment: Payment) => payment.status === 'pending' && payment.due_date && payment.due_date < new Date().toISOString().slice(0, 10) ? 'overdue' : payment.status

  useEffect(() => {
    api.get<Payment[]>('/payments')
      .then(setPayments)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 p-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold text-slate-800 dark:text-zinc-100">💰 Payments</h1>
        <Link href="/dashboard/payments/new" className="btn-primary">Add Payment</Link>
      </header>
      {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">{error}</p>}

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {paymentTypes.map((card) => {
          const totals = payments
            .filter((payment) => payment.type.toLowerCase() === card.type)
            .reduce<Record<string, number>>((sum, payment) => {
              const currency = payment.currency || getWorkspaceCurrency()
              sum[currency] = (sum[currency] || 0) + parseMoneyAmount(payment.amount)
              return sum
            }, {})
          return (
            <Link key={card.type} href={card.link}>
              <div className="cursor-pointer rounded-xl border border-slate-200 bg-white p-6 shadow-md transition hover:shadow-lg dark:border-[#27272A] dark:bg-[#111114]">
                <div className="mb-3 text-4xl">{card.icon}</div>
                <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">{card.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-800 dark:text-zinc-100">{loading ? '—' : Object.entries(totals).map(([currency, total]) => formatMoney(total, currency)).join(' · ') || formatMoney(0, getWorkspaceCurrency())}</p>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md dark:border-[#27272A] dark:bg-[#111114]">
        <h2 className="mb-6 text-2xl font-bold text-slate-800 dark:text-zinc-100">Recent Payments</h2>
        {loading ? <p className="py-5 text-slate-500 dark:text-zinc-400">Loading payments...</p> : payments.length === 0 ? (
          <p className="py-5 text-slate-500 dark:text-zinc-400">No payment records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-[#09090B]">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-zinc-300">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-zinc-300">Client / Project</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-zinc-300">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-zinc-300">Payment / Due Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-zinc-300">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-zinc-300">Invoice / Notes</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-slate-200 hover:bg-slate-50 dark:border-[#27272A] dark:hover:bg-[#1A1A1E]">
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-zinc-100"><Link href={`/dashboard/payments/${payment.id}`} className="hover:text-blue-600">{payment.type}</Link></td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-zinc-400"><div className="flex flex-col gap-1">{payment.client_code && <span><span className="mr-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold dark:bg-zinc-800">{payment.client_code}</span>{payment.client_name}</span>}{payment.project_code && <span><span className="mr-1 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{payment.project_code}</span>{payment.project_name}</span>}{!payment.client_code && !payment.project_code && '—'}</div></td>
                    <td className="px-4 py-3 font-bold text-green-600 dark:text-green-400">{formatMoney(payment.amount, payment.currency)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-zinc-400"><span className="block">{payment.date ? new Date(`${payment.date}T00:00:00`).toLocaleDateString() : '—'}</span>{payment.due_date && <span className="mt-1 block text-xs text-slate-500 dark:text-zinc-400">Due {new Date(`${payment.due_date}T00:00:00`).toLocaleDateString()}</span>}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${
                        paymentStatus(payment) === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300' : paymentStatus(payment) === 'overdue' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
                      }`}>
                        {paymentStatus(payment).charAt(0).toUpperCase() + paymentStatus(payment).slice(1)}
                      </span>
                    </td>
                    <td className="max-w-56 px-4 py-3 text-sm text-slate-600 dark:text-zinc-400">{payment.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
