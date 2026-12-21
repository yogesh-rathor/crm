'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '../../../../../lib/api'

type Project = { id: string; project_code?: string; name: string }
type Developer = { id: string; dev_code?: string; name: string }

export default function NewAssignmentPage() {
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [developers, setDevelopers] = useState<Developer[]>([])
  const [projectId, setProjectId] = useState('')
  const [developerId, setDeveloperId] = useState('')
  const [hoursAllocated, setHoursAllocated] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.get<Project[]>('/projects'), api.get<Developer[]>('/developers')])
      .then(([loadedProjects, loadedDevelopers]) => {
        if (!active) return
        setProjects(loadedProjects)
        setDevelopers(loadedDevelopers)
      })
      .catch((loadError: Error) => {
        if (active) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.post('/assignments', {
        project_id: projectId,
        developer_id: developerId,
        hours_allocated: hoursAllocated ? Number(hoursAllocated) : null,
      })
      router.push('/dashboard/developers/assignments')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to create assignment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-8">
      <header className="mx-auto mb-6 max-w-2xl">
        <Link href="/dashboard/developers/assignments" className="text-sm font-medium text-blue-700 hover:underline dark:text-blue-300">← Back to assignments</Link>
        <h1 className="mt-4 text-3xl font-bold">Add Assignment</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Assign a developer to a project in your workspace.</p>
      </header>
      <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
        {loading ? <p className="text-sm text-slate-500 dark:text-zinc-400">Loading projects and developers…</p> : <>
          <label className="block text-sm font-medium">Project
            <select className="input mt-1" value={projectId} onChange={(event) => setProjectId(event.target.value)} required>
              <option value="">Select a project…</option>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.project_code || 'PRJ'} — {project.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Developer
            <select className="input mt-1" value={developerId} onChange={(event) => setDeveloperId(event.target.value)} required>
              <option value="">Select a developer…</option>
              {developers.map((developer) => <option key={developer.id} value={developer.id}>{developer.dev_code || 'DEV'} — {developer.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Allocated hours <span className="font-normal text-slate-500 dark:text-zinc-400">(optional)</span>
            <input className="input mt-1" type="number" min="0" step="0.5" value={hoursAllocated} onChange={(event) => setHoursAllocated(event.target.value)} />
          </label>
          {!projects.length || !developers.length ? <p className="text-sm text-amber-700 dark:text-amber-300">Add at least one project and one developer before creating an assignment.</p> : null}
        </>}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading || saving || !projects.length || !developers.length}>{saving ? 'Saving…' : 'Add Assignment'}</button>
          <Link href="/dashboard/developers/assignments" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
