'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { FolderOpen, Plus } from 'lucide-react'
import { api } from '../../../lib/api'
import { formatMoney } from '../../../lib/money'

type Expense = { id: string; category: string; amount: number; currency?: string; description?: string; date: string; status: string }

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<Expense[]>('/expenses')
      .then(setExpenses)
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [])

  return <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Finance</p>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold tracking-tight">Expenses</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Record and organize workspace spending.</p></div><Link href="/dashboard/expenses/new" className="btn-primary inline-flex items-center gap-2"><Plus className="h-4 w-4" />Add expense</Link></div>
    <Link href="/dashboard/expenses/category" className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium shadow-sm hover:border-blue-300 dark:border-[#27272A] dark:bg-[#111114]"><FolderOpen className="h-4 w-4 text-blue-600" />Browse by category</Link>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]"><h2 className="text-lg font-semibold">Expense records</h2>{loading ? <p className="py-8 text-sm text-slate-500 dark:text-zinc-400">Loading expenses...</p> : expenses.length ? <ul className="mt-4 divide-y divide-slate-100 dark:divide-[#27272A]">{expenses.map((expense) => <li key={expense.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><span className="font-medium">{expense.description || expense.category}<span className="ml-2 text-sm font-normal text-slate-500 dark:text-zinc-400">{expense.category} · {expense.status}</span></span><span className="text-sm font-semibold">{formatMoney(expense.amount, expense.currency)} <time className="ml-2 text-xs font-normal text-slate-500 dark:text-zinc-400">{expense.date}</time></span></li>)}</ul> : <div className="py-8 text-center"><p className="text-sm text-slate-500 dark:text-zinc-400">No expense records yet. Add one to begin tracking costs.</p><Link href="/dashboard/expenses/new" className="mt-4 inline-flex btn-primary">Add your first expense</Link></div>}{loadError && <p role="alert" className="text-sm text-red-600">{loadError}</p>}</section>
  </div>
}
