'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

interface Lead {
  id: string
  company: string
  contact: string
  email: string
  phone?: string
  deal_value: number
  stage: string
  probability: number
  last_contact?: string
  next_followup?: string
  status: string
  notes?: string
}

export default function SalesLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    setLoading(true)
    setLoadError('')
    try {
      setLeads(await api.getLeads())
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load sales leads.')
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = () => {
    if (leads.length === 0) return { total: 0, pipeline: '$0', conversion: '0%', followups: 0 }

    const totalValue = leads.reduce((sum, lead) => sum + (lead.deal_value || 0), 0)
    const avgProbability = leads.length > 0 ? Math.round(leads.reduce((sum, l) => sum + (l.probability || 0), 0) / leads.length) : 0
    const overdueFollowups = leads.filter(l => l.next_followup && new Date(l.next_followup) < new Date()).length

    return {
      total: leads.length,
      pipeline: `$${(totalValue / 1000).toFixed(0)}K`,
      conversion: `${avgProbability}%`,
      followups: overdueFollowups
    }
  }

  const stats = calculateStats()

  const stageColors: { [key: string]: string } = {
    'Qualification': 'bg-blue-100 text-blue-800',
    'Discovery': 'bg-blue-100 text-blue-800',
    'Proposal': 'bg-yellow-100 text-yellow-800',
    'Negotiation': 'bg-orange-100 text-orange-800',
    'Closed': 'bg-green-100 text-green-800',
  }

  return (
    <div className="p-4 md:p-8 pb-20 md:pb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-2xl md:text-4xl font-bold text-slate-800">🛍️ Sales Leads</h1>
        <Link href="/dashboard/sales/leads/new" className="w-full md:w-auto px-4 py-2 md:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-center">
          + Add Lead
        </Link>
      </div>
      {loadError && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}

      {/* Summary Cards - Mobile Optimized */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-8">
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Total Leads</p>
          <p className="text-2xl md:text-4xl font-bold text-slate-800 mt-1 md:mt-2">{stats.total}</p>
          <p className="text-xs text-green-600 mt-1">Active leads</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Pipeline Value</p>
          <p className="text-2xl md:text-4xl font-bold text-emerald-600 mt-1 md:mt-2">{stats.pipeline}</p>
          <p className="text-xs text-green-600 mt-1">Total value</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Avg Win Rate</p>
          <p className="text-2xl md:text-4xl font-bold text-blue-600 mt-1 md:mt-2">{stats.conversion}</p>
          <p className="text-xs text-blue-600 mt-1">Probability</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Follow-ups Due</p>
          <p className="text-2xl md:text-4xl font-bold text-orange-600 mt-1 md:mt-2">{stats.followups}</p>
          <p className="text-xs text-orange-600 mt-1">This week</p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 text-center">
          <p className="text-slate-600">Loading leads...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && leads.length === 0 && (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 md:p-12 text-center">
          <p className="text-2xl mb-4">📭</p>
          <p className="text-slate-600 mb-6">No leads yet. Create your first lead to get started!</p>
          <Link href="/dashboard/sales/leads/new" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium inline-block">
            Create First Lead
          </Link>
        </div>
      )}

      {/* Leads Table - Mobile Responsive */}
      {!loading && leads.length > 0 && (
        <>
          {/* Desktop View */}
          <div className="hidden md:block bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Company</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Contact</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Email</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Deal Value</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Stage</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Probability</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b border-slate-200 hover:bg-slate-50 transition">
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        <button
                          onClick={() => setSelectedLead(lead)}
                          className="text-blue-600 hover:underline"
                        >
                          {lead.company}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{lead.contact}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{lead.email}</td>
                      <td className="px-6 py-4 font-bold text-emerald-600">${lead.deal_value?.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${stageColors[lead.stage as keyof typeof stageColors]}`}>
                          {lead.stage}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${lead.probability}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-slate-700">{lead.probability}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <button className="text-blue-600 hover:underline">Edit</button>
                        <button className="text-green-600 hover:underline">Follow-up</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {leads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => setSelectedLead(lead)}
                className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 cursor-pointer hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-lg">{lead.company}</h3>
                    <p className="text-slate-600 text-sm">{lead.contact}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ml-2 ${stageColors[lead.stage as keyof typeof stageColors]}`}>
                    {lead.stage}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Deal Value</span>
                    <span className="font-bold text-emerald-600">${lead.deal_value?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Win Probability</span>
                    <span className="font-bold text-blue-600">{lead.probability}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${lead.probability}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 font-medium">
                    Edit
                  </button>
                  <button className="flex-1 px-3 py-2 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 font-medium">
                    Follow-up
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Lead Detail Sidebar - Mobile Modal Style */}
      {selectedLead && (
        <>
          {/* Mobile Overlay */}
          <div
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={() => setSelectedLead(null)}
          />

          {/* Sidebar */}
          <div className={`fixed ${selectedLead ? 'right-0' : '-right-full'} top-0 h-screen w-full md:w-96 bg-white shadow-2xl border-l border-slate-200 p-6 overflow-y-auto z-40 transition-all duration-300`}>
            <button
              onClick={() => setSelectedLead(null)}
              className="text-2xl text-slate-600 hover:text-slate-800 mb-4"
            >
              ✕
            </button>

            {selectedLead && (
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">{selectedLead.company}</h2>

                <div className="space-y-6">
                  <div>
                    <p className="text-slate-600 text-sm font-semibold">Contact Person</p>
                    <p className="text-lg text-slate-800 mt-1">{selectedLead.contact}</p>
                  </div>

                  <div>
                    <p className="text-slate-600 text-sm font-semibold">Email</p>
                    <a href={`mailto:${selectedLead.email}`} className="text-blue-600 mt-1 break-all hover:underline">
                      {selectedLead.email}
                    </a>
                  </div>

                  <div>
                    <p className="text-slate-600 text-sm font-semibold">Phone</p>
                    <p className="text-slate-800 mt-1">{selectedLead.phone || 'N/A'}</p>
                  </div>

                  <div>
                    <p className="text-slate-600 text-sm font-semibold">Deal Value</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">${selectedLead.deal_value?.toLocaleString()}</p>
                  </div>

                  <div>
                    <p className="text-slate-600 text-sm font-semibold">Stage</p>
                    <p className={`mt-1 inline-block px-3 py-1 rounded ${stageColors[selectedLead.stage as keyof typeof stageColors]}`}>
                      {selectedLead.stage}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-600 text-sm font-semibold">Win Probability</p>
                    <div className="mt-2">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-semibold text-slate-700">{selectedLead.probability}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                          className="bg-blue-500 h-3 rounded-full"
                          style={{ width: `${selectedLead.probability}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-6">
                    <p className="text-slate-600 text-sm font-semibold mb-3">Notes</p>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-slate-700">{selectedLead.notes || 'No notes added'}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-4">
                    <button className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                      Edit Lead
                    </button>
                    <button className="w-full px-4 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-medium">
                      Log Activity
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
