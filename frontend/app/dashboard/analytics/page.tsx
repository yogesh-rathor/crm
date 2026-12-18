import Link from 'next/link'
import { BarChart3, CreditCard, TrendingDown } from 'lucide-react'

export default function AnalyticsPage() {
  return <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Insights</p>
    <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Explore revenue and spending summaries for your workspace.</p>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <Link href="/dashboard/analytics/revenue" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 dark:border-[#27272A] dark:bg-[#111114]"><BarChart3 className="h-5 w-5 text-blue-600" /><h2 className="mt-4 font-semibold">Revenue</h2><p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Review payment and revenue activity.</p></Link>
      <Link href="/dashboard/analytics/expenses" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 dark:border-[#27272A] dark:bg-[#111114]"><TrendingDown className="h-5 w-5 text-blue-600" /><h2 className="mt-4 font-semibold">Expenses</h2><p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Review expense summaries and categories.</p></Link>
    </div>
    <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-[#27272A] dark:bg-[#111114]">
      <h2 className="text-lg font-semibold">Insights appear as records are added</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-zinc-400">Revenue and expense summaries are ready to explore. Add workspace records to populate meaningful totals.</p>
      <div className="mt-5 flex justify-center gap-3"><Link href="/dashboard/payments" className="btn-secondary inline-flex items-center gap-2"><CreditCard className="h-4 w-4" />Payments</Link><Link href="/dashboard/expenses" className="btn-secondary">Expenses</Link></div>
    </section>
  </div>
}
