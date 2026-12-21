'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '../../../lib/api'
import { getUserRole } from '../../../lib/demoAuth'
import { formatMoney } from '../../../lib/money'

interface Project {
  id: string
  project_code?: string
  client_code?: string
  client_name?: string
  name: string
  client_id: string
  status: string
  progress?: number
  budget: number | null
  currency?: string
  start_date: string
  end_date: string
  created_at: string
  assigned_developers?: { id: string; dev_code?: string; name: string }[]
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [userRole] = useState(getUserRole)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<Project[]>('/projects')
      .then(setProjects)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return

    try {
      await api.delete(`/projects/${projectId}`)
      setProjects((current) => current.filter((p) => p.id !== projectId))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete project')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
      case 'delayed':
      case 'on_hold':
      case 'planning':
        return status === 'delayed' || status === 'on_hold'
          ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-zinc-800 dark:text-zinc-300'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#09090B] dark:text-zinc-100">
      {/* Header */}
      <header className="bg-white shadow dark:bg-[#111114]">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-zinc-100">Projects</h1>
            <p className="text-gray-600 dark:text-zinc-400">Manage your projects</p>
          </div>
          <div className="flex gap-4">
            <Link href="/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
            {userRole === 'owner' && <Link href="/dashboard/projects/new" className="btn-primary">Add Project</Link>}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
            {error}
          </div>
        )}

        {projects.length === 0 ? (
          <div className="card text-center py-12">
            <p className="mb-4 text-gray-500 dark:text-zinc-400">{userRole === 'developer' ? 'No projects are assigned to you yet.' : 'No projects yet.'}</p>
            {userRole === 'owner' && <Link href="/dashboard/projects/new" className="btn-primary inline-block">Add your first project</Link>}
          </div>
        ) : (
          <div className="overflow-x-auto card">
            <table className="w-full">
              <thead className="border-b bg-gray-50 dark:border-[#27272A] dark:bg-[#09090B]">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Project Code</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Client</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Budget</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Progress</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Assigned Developers</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Due Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id} className="border-b hover:bg-gray-50 dark:border-[#27272A] dark:hover:bg-[#1A1A1E]">
                    <td className="px-6 py-4"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{project.project_code || '—'}</span></td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-zinc-100">{project.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400"><span className="mr-2 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold dark:bg-zinc-800">{project.client_code || '—'}</span>{project.client_name || project.client_id}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                        {project.status === 'in_progress' ? 'Active' : project.status === 'on_hold' ? 'Delayed' : project.status.split('_').join(' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400">
                      {project.budget != null ? formatMoney(project.budget, project.currency) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2"><div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-[#27272A]"><div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: `${Math.min(100, Math.max(0, project.progress || 0))}%` }} /></div><span className="text-xs text-gray-600 dark:text-zinc-400">{project.progress || 0}%</span></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex max-w-64 flex-wrap gap-1">{project.assigned_developers?.length ? project.assigned_developers.map((developer) => <span key={developer.id} className="rounded-full bg-violet-50 px-2 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950/50 dark:text-violet-300" title={developer.name}>{developer.dev_code || developer.name}</span>) : <span className="text-xs text-gray-500 dark:text-zinc-400">Unassigned</span>}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400">
                      {project.end_date ? new Date(project.end_date).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm space-x-2">
                      {userRole === 'owner' && <><Link
                        href={`/dashboard/projects/${project.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button></>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
