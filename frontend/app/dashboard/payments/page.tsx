'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '../../../lib/api'

type Payment = { id: string; type: string; amount: number; date: string; status: string; description?: string }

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

  useEffect(() => {
    api.get<Payment[]>('/payments')
      .then(setPayments)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold text-slate-800">💰 Payments</h1>
        <Link href="/dashboard/payments/new" className="btn-primary">Add Payment</Link>
      </header>
      {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>}

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {paymentTypes.map((card) => {
          const total = payments
            .filter((payment) => payment.type.toLowerCase() === card.type)
            .reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
          return (
            <Link key={card.type} href={card.link}>
              <div className="cursor-pointer rounded-xl border border-slate-200 bg-white p-6 shadow-md transition hover:shadow-lg">
                <div className="mb-3 text-4xl">{card.icon}</div>
                <p className="text-sm font-medium text-slate-600">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-800">{loading ? '—' : `$${total.toLocaleString()}`}</p>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md">
        <h2 className="mb-6 text-2xl font-bold text-slate-800">Recent Payments</h2>
        {loading ? <p className="py-5 text-slate-500">Loading payments...</p> : payments.length === 0 ? (
          <p className="py-5 text-slate-500">No payment records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{payment.description || payment.type}</td>
                    <td className="px-4 py-3 font-bold text-green-600">${Number(payment.amount).toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-600">{payment.date}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${
                        payment.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {payment.status}
                      </span>
                    </td>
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
