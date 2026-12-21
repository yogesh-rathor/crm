'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '../../../lib/api'

type Assignment = {
  id: string
  project_id: string
  hours_allocated?: number
  hours_logged?: number
  status: string
}
type Project = { id: string; name: string; status: string; progress?: number }

export default function DeveloperProgressPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get<Assignment[]>('/assignments'),
      api.get<Project[]>('/projects'),
    ])
      .then(([loadedAssignments, loadedProjects]) => {
        setAssignments(loadedAssignments)
        setProjects(loadedProjects)
      })
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const projectById = new Map(projects.map((project) => [project.id, project]))

  return (
    <div className="min-h-screen bg-[#f6f7f9] px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Team</p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">Developer progress</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Assigned projects and logged work from your workspace.</p>
      {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
      {loading ? <p className="mt-8 text-sm text-slate-500 dark:text-zinc-400">Loading progress...</p> : assignments.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">No assigned projects yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-zinc-400">Progress will appear when projects are assigned to your developer account.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4">
          {assignments.map((assignment) => {
            const project = projectById.get(assignment.project_id)
            return (
              <article key={assignment.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-slate-900 dark:text-zinc-100">{project?.name || 'Assigned project'}</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                      {assignment.hours_logged || 0} / {assignment.hours_allocated || 0} hours logged
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {assignment.status.split('_').join(' ')}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
      <Link href="/dashboard/projects" className="mt-6 inline-flex btn-secondary">View assigned projects</Link>
    </div>
  )
}
