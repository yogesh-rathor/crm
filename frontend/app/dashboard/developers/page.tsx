'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Code2, ClipboardList, UserPlus } from 'lucide-react'
import { api } from '../../../lib/api'

type Developer = { id: string; dev_code?: string; name: string; email: string; status: string }

export default function DevelopersPage() {
  const [developers, setDevelopers] = useState<Developer[]>([])
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<Developer[]>('/developers')
      .then(setDevelopers)
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [])

  return <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Team</p>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold tracking-tight">Developers</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Manage your team directory, assignments, and progress.</p></div><Link href="/dashboard/developers/new" className="btn-primary inline-flex items-center gap-2"><UserPlus className="h-4 w-4" />Add Developer</Link></div>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <Link href="/dashboard/developers/assignments" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 dark:border-[#27272A] dark:bg-[#111114]"><ClipboardList className="h-5 w-5 text-blue-600" /><h2 className="mt-4 font-semibold">Assignments</h2><p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Review developer and project assignments.</p></Link>
      <Link href="/dashboard/developer-progress" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 dark:border-[#27272A] dark:bg-[#111114]"><Code2 className="h-5 w-5 text-blue-600" /><h2 className="mt-4 font-semibold">Progress tracker</h2><p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Track hours and delivery progress.</p></Link>
    </div>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
      <h2 className="text-lg font-semibold">Developer directory</h2>
      {loading ? <p className="py-8 text-sm text-slate-500 dark:text-zinc-400">Loading developers...</p> : developers.length ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-[#27272A] dark:text-zinc-400">
              <tr><th className="px-3 py-3">Developer ID</th><th className="px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#27272A]">
              {developers.map((developer) => <tr key={developer.id}>
                <td className="px-3 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{developer.dev_code || '—'}</span></td>
                <td className="px-3 py-3 font-medium">{developer.name}</td>
                <td className="px-3 py-3 text-slate-500 dark:text-zinc-400">{developer.email}</td>
                <td className="px-3 py-3 capitalize text-slate-500 dark:text-zinc-400">{developer.status.replace('_', ' ')}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      ) : <div className="py-8 text-center"><p className="text-sm text-slate-500 dark:text-zinc-400">No developers added yet. Create a record to start building your team directory.</p><Link href="/dashboard/developers/new" className="mt-4 inline-flex btn-primary">Add your first developer</Link></div>}
      {loadError && <p role="alert" className="text-sm text-red-600">{loadError}</p>}
    </section>
  </div>
}
