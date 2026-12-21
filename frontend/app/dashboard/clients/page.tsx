'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '../../../lib/api'

interface Client {
  id: string
  client_code?: string
  name: string
  email: string
  company: string
  phone: string
  status: string
  created_at: string
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<Client[]>('/clients')
      .then(setClients)
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (clientId: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return

    try {
      await api.delete(`/clients/${clientId}`)
      setClients((current) => current.filter((c) => c.id !== clientId))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete client')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-zinc-800 dark:text-zinc-300'
      case 'prospect':
      case 'lead':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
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
            <h1 className="text-3xl font-bold text-gray-800 dark:text-zinc-100">Clients</h1>
            <p className="text-gray-600 dark:text-zinc-400">Manage your clients</p>
          </div>
          <div className="flex gap-4">
            <Link href="/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
            <Link href="/dashboard/clients/new" className="btn-primary">
              Add Client
            </Link>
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

        {clients.length === 0 ? (
          <div className="card text-center py-12">
            <p className="mb-4 text-gray-500 dark:text-zinc-400">No clients yet.</p>
            <Link href="/dashboard/clients/new" className="btn-primary inline-block">
              Add your first client
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto card">
            <table className="w-full">
              <thead className="border-b bg-gray-50 dark:border-[#27272A] dark:bg-[#09090B]">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Client Code</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Company</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Phone</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-zinc-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-b hover:bg-gray-50 dark:border-[#27272A] dark:hover:bg-[#1A1A1E]">
                    <td className="px-6 py-4"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{client.client_code || '—'}</span></td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-zinc-100">{client.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400">{client.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400">{client.company || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400">{client.phone || '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(client.status)}`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm space-x-2">
                      <Link
                        href={`/dashboard/clients/${client.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(client.id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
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
