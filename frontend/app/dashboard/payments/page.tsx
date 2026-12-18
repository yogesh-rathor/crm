'use client'

import Link from 'next/link'

export default function PaymentsPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-slate-800 mb-8">💰 Payments</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { icon: '👥', label: 'Developer Payments', value: '$18,500', link: '/dashboard/payments/developer' },
          { icon: '👤', label: 'Client Payments', value: '$38,500', link: '/dashboard/payments/client' },
          { icon: '🔌', label: 'API Payments', value: '$4,200', link: '/dashboard/payments/api' },
          { icon: '⚙️', label: 'Backend Payments', value: '$2,100', link: '/dashboard/payments/backend' },
        ].map((card, idx) => (
          <Link key={idx} href={card.link}>
            <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 hover:shadow-lg transition cursor-pointer">
              <div className="text-4xl mb-3">{card.icon}</div>
              <p className="text-slate-600 text-sm font-medium">{card.label}</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{card.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Recent Payments</h2>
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
              {[
                { type: 'Client Payment', amount: '$5,000', date: 'Dec 1, 2024', status: 'Paid' },
                { type: 'Developer Salary', amount: '$2,500', date: 'Nov 30, 2024', status: 'Paid' },
                { type: 'API Payment', amount: '$250', date: 'Nov 28, 2024', status: 'Pending' },
              ].map((payment, idx) => (
                <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{payment.type}</td>
                  <td className="px-4 py-3 font-bold text-green-600">{payment.amount}</td>
                  <td className="px-4 py-3 text-slate-600">{payment.date}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      payment.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
