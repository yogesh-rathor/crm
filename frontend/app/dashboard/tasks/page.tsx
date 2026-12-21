'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '../../../lib/api'

type Task = {
  id: string
  title: string
  description?: string | null
  status: string
  due_date?: string | null
  client_code?: string | null
  project_code?: string | null
  lead_company?: string | null
  assignee_code?: string | null
  assignee_name?: string | null
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<Task[]>('/tasks').then(setTasks).catch((loadError: Error) => setError(loadError.message)).finally(() => setLoading(false))
  }, [])

  return <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-bold">Tasks</h1><p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Track work linked to clients, projects, and leads.</p></div>
      <Link href="/dashboard/tasks/new" className="btn-primary">Create Task</Link>
    </header>
    {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#111114]">
      {loading ? <p className="py-6 text-sm text-slate-500">Loading tasks…</p> : tasks.length ? <ul className="divide-y divide-slate-100 dark:divide-[#27272A]">
        {tasks.map((task) => <li key={task.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div><h2 className="font-semibold">{task.title}</h2><p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">{task.description || 'No description'} · {task.status}{task.due_date ? ` · Due ${task.due_date}` : ''}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {task.client_code && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold dark:bg-zinc-800">{task.client_code}</span>}
              {task.project_code && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{task.project_code}</span>}
              {task.lead_company && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">{task.lead_company}</span>}
            </div>
          </div>
          {task.assignee_name && <span className="flex items-center gap-2 text-sm text-slate-500 dark:text-zinc-400">{task.assignee_code && <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">{task.assignee_code}</span>}{task.assignee_name}</span>}
        </li>)}
      </ul> : <p className="py-8 text-center text-sm text-slate-500 dark:text-zinc-400">No tasks yet.</p>}
    </section>
  </div>
}
