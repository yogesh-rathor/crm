'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '../../../../lib/api'

type Project = { id: string; name: string; status: string; start_date?: string; end_date?: string }

export default function ProjectProgressPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get<Project[]>('/projects')
      .then(setProjects)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[#f6f7f9] px-6 py-8 sm:px-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Delivery</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold tracking-tight text-slate-900">Project progress</h1><p className="mt-2 text-slate-500">Status and timelines from your project records.</p></div>
        <Link href="/dashboard/projects" className="btn-secondary">All projects</Link>
      </div>
      {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <p className="mt-8 text-sm text-slate-500">Loading projects…</p> : projects.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><h2 className="text-lg font-semibold text-slate-900">No projects to track</h2><p className="mt-2 text-sm text-slate-500">Create a project to see its status and timeline here.</p><Link href="/dashboard/projects/new" className="mt-5 inline-flex btn-primary">Add a project</Link></div>
      ) : <div className="mt-8 grid gap-4">{projects.map((project) => <article key={project.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">{project.name}</h2><p className="mt-1 text-sm text-slate-500">{project.start_date ? new Date(project.start_date).toLocaleDateString() : 'Start date not set'} <span className="px-1">→</span> {project.end_date ? new Date(project.end_date).toLocaleDateString() : 'Due date not set'}</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">{(project.status || 'planning').split('_').join(' ')}</span></div></article>)}</div>}
    </div>
  )
}
