'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import Link from 'next/link'
import { formatMoney } from '@/lib/money'

interface FollowUp {
  id: string
  company: string
  contact: string
  due_date: string
  status: string
  type: string
  notes: string
  priority: string
  deal_value?: string
  currency?: string
  client_code?: string
  project_code?: string
  last_contact?: string
  created_at: string
  updated_at: string
}

export default function FollowUpsPage() {
  const [followups, setFollowups] = useState<FollowUp[]>([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    fetchFollowups()
  }, [])

  const fetchFollowups = async () => {
    setLoading(true)
    setLoadError('')
    try {
      setFollowups(await api.getFollowUps())
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load follow-ups.')
    } finally {
      setLoading(false)
    }
  }

  const filteredFollowUps = followups.filter(fu => {
    if (filter === 'all') return true
    return fu.status === filter
  })

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'low':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-slate-100 text-slate-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-blue-100 text-blue-800'
      case 'overdue':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-slate-100 text-slate-800'
    }
  }

  const stats = {
    total: followups.length,
    pending: followups.filter(f => f.status === 'pending').length,
    overdue: followups.filter(f => f.status === 'overdue').length,
    completed: followups.filter(f => f.status === 'completed').length
  }

  return (
    <div className="p-4 md:p-8 pb-20 md:pb-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><h1 className="text-2xl font-bold text-slate-800 md:text-4xl">⏰ Follow-up Tracker</h1><Link href="/dashboard/sales/follow-ups/new" className="btn-primary">Schedule Follow-up</Link></div>
      {loadError && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}

      {/* Summary Cards - Mobile Optimized */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-8">
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Total Follow-ups</p>
          <p className="text-2xl md:text-4xl font-bold text-slate-800 mt-1 md:mt-2">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Pending</p>
          <p className="text-2xl md:text-4xl font-bold text-blue-600 mt-1 md:mt-2">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Overdue</p>
          <p className="text-2xl md:text-4xl font-bold text-red-600 mt-1 md:mt-2">{stats.overdue}</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Completed</p>
          <p className="text-2xl md:text-4xl font-bold text-green-600 mt-1 md:mt-2">{stats.completed}</p>
        </div>
      </div>

      {/* Filter Buttons - Mobile Optimized */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { label: 'All', value: 'all' },
          { label: 'Pending', value: 'pending' },
          { label: 'Overdue', value: 'overdue' },
          { label: 'Completed', value: 'completed' },
        ].map((btn) => (
          <button
            key={btn.value}
            onClick={() => setFilter(btn.value)}
            className={`px-3 md:px-4 py-2 rounded-lg font-medium transition text-sm md:text-base whitespace-nowrap ${
              filter === btn.value
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-500'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 text-center">
          <p className="text-slate-600">Loading follow-ups...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredFollowUps.length === 0 && (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 md:p-12 text-center">
          <p className="text-2xl mb-4">📭</p>
          <p className="text-slate-600">No follow-ups found for this filter.</p>
        </div>
      )}

      {/* Follow-ups Cards - Mobile Optimized */}
      {!loading && filteredFollowUps.length > 0 && (
        <div className="space-y-4">
          {filteredFollowUps.map((followUp) => (
            <div key={followUp.id} className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-4 md:p-6 hover:shadow-lg transition">
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 md:gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg md:text-xl font-bold text-slate-800 truncate">{followUp.company}</h3>
                  <p className="text-slate-600 text-sm md:text-base">{followUp.contact}</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getPriorityColor(followUp.priority)}`}>
                    {followUp.priority.charAt(0).toUpperCase() + followUp.priority.slice(1)}
                  </span>
                  <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(followUp.status)}`}>
                    {followUp.status.charAt(0).toUpperCase() + followUp.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Details Grid - Responsive */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs md:text-sm text-slate-600 font-semibold">Follow-up Type</p>
                  <p className="text-sm md:text-base text-slate-800 font-semibold mt-1">{followUp.type}</p>
                </div>
                <div>
                  <p className="text-xs md:text-sm text-slate-600 font-semibold">Due Date</p>
                  <p className={`text-sm md:text-base font-semibold mt-1 ${
                    followUp.status === 'overdue' ? 'text-red-600' : 'text-blue-600'
                  }`}>
                    {followUp.due_date}
                  </p>
                </div>
                <div>
                  <p className="text-xs md:text-sm text-slate-600 font-semibold">Last Contact</p>
                  <p className="text-sm md:text-base text-slate-800 font-semibold mt-1">{followUp.last_contact || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs md:text-sm text-slate-600 font-semibold">Deal Value</p>
                  <p className="text-sm md:text-base text-emerald-600 font-bold mt-1">{followUp.deal_value ? formatMoney(followUp.deal_value, followUp.currency) : 'N/A'}</p>
                </div>
                {(followUp.client_code || followUp.project_code) && <div className="mb-4 flex gap-2">{followUp.client_code && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold dark:bg-zinc-800">{followUp.client_code}</span>}{followUp.project_code && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">{followUp.project_code}</span>}</div>}
              </div>

              {/* Notes */}
              <div className="mb-4">
                <p className="text-xs md:text-sm text-slate-600 font-semibold mb-2">Notes</p>
                <p className="text-sm md:text-base text-slate-700 bg-slate-50 p-3 rounded-lg line-clamp-2 md:line-clamp-none">{followUp.notes}</p>
              </div>

              {/* Action Buttons - Responsive */}
              <div className="flex flex-col sm:flex-row gap-2">
                <button className="flex-1 px-4 py-2 md:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm md:text-base">
                  Mark Complete
                </button>
                <button className="flex-1 px-4 py-2 md:py-3 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium text-sm md:text-base">
                  Reschedule
                </button>
                <button className="flex-1 px-4 py-2 md:py-3 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium text-sm md:text-base">
                  Call Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
