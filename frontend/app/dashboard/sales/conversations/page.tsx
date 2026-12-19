'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

interface Conversation {
  id: string
  company: string
  date: string
  type: string
  participants: string
  notes: string
  duration?: string
  next_step?: string
  created_at: string
}

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [companies, setCompanies] = useState<string[]>([])
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    fetchConversations()
  }, [])

  const fetchConversations = async () => {
    setLoading(true)
    setLoadError('')
    try {
      const data = await api.get<Conversation[]>('/conversations')
      setConversations(data)
      const uniqueCompanies = Array.from(new Set(data.map((conversation) => conversation.company)))
      setCompanies(uniqueCompanies)
      setSelectedCompany(uniqueCompanies[0] || null)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load conversations.')
    } finally {
      setLoading(false)
    }
  }

  const selectedConversations = selectedCompany
    ? conversations.filter(c => c.company === selectedCompany)
    : []

  const stats = {
    total: conversations.length,
    thisMonth: conversations.filter(c => {
      const date = new Date(c.date)
      const now = new Date()
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    }).length,
    calls: conversations.filter(c => c.type === 'Call').length,
    emails: conversations.filter(c => c.type === 'Email').length
  }

  const getTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'Call': '☎️',
      'Email': '📧',
      'Meeting': '🤝'
    }
    return icons[type] || '📝'
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8">
        <p className="text-slate-600">Loading conversations...</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 pb-20 md:pb-8">
      <h1 className="text-2xl md:text-4xl font-bold text-slate-800 mb-8">💬 Conversation History</h1>
      {loadError && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}

      {/* Summary Cards - Mobile Optimized */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-8">
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Total Conversations</p>
          <p className="text-2xl md:text-4xl font-bold text-slate-800 mt-1 md:mt-2">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">This Month</p>
          <p className="text-2xl md:text-4xl font-bold text-blue-600 mt-1 md:mt-2">{stats.thisMonth}</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Calls</p>
          <p className="text-2xl md:text-4xl font-bold text-green-600 mt-1 md:mt-2">{stats.calls}</p>
        </div>
        <div className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-3 md:p-6">
          <p className="text-xs md:text-sm text-slate-600 font-semibold">Emails</p>
          <p className="text-2xl md:text-4xl font-bold text-blue-600 mt-1 md:mt-2">{stats.emails}</p>
        </div>
      </div>

      {/* Layout - Desktop and Mobile Responsive */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Company List - Sidebar */}
        <div className={`${sidebarOpen ? 'block' : 'hidden'} md:block`}>
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800">Leads</h3>
              <button
                onClick={() => setSidebarOpen(false)}
                className="md:hidden text-2xl text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {companies.map((company) => (
                <button
                  key={company}
                  onClick={() => {
                    setSelectedCompany(company)
                    setSidebarOpen(false)
                  }}
                  className={`w-full text-left px-4 py-3 border-b border-slate-100 transition ${
                    selectedCompany === company
                      ? 'bg-blue-50 border-l-4 border-l-blue-600'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <p className="font-semibold text-slate-800 truncate">{company}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    {selectedConversations.length} conversation{selectedConversations.length !== 1 ? 's' : ''}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Conversation Details */}
        <div className="md:col-span-3">
          {/* Mobile Company Selector */}
          <div className="md:hidden mb-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-left flex justify-between items-center"
            >
              <span>Select Company: {selectedCompany}</span>
              <span>⋮</span>
            </button>
          </div>

          {selectedCompany && selectedConversations.length > 0 ? (
            <div className="bg-white rounded-xl shadow-md border border-slate-200 p-4 md:p-6">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-6">{selectedCompany}</h2>

              <div className="space-y-6">
                {selectedConversations.map((conv) => (
                  <div key={conv.id} className="border-l-4 border-blue-500 pl-4 md:pl-6 pb-6 last:pb-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 md:gap-0 mb-3">
                      <div>
                        <p className="text-xs md:text-sm text-slate-600 font-semibold">{conv.date}</p>
                        <p className="text-lg md:text-2xl font-bold text-slate-800 mt-1">
                          {getTypeIcon(conv.type)} {conv.type}
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded text-xs md:text-sm font-semibold whitespace-nowrap">
                        {conv.duration}
                      </span>
                    </div>

                    <p className="text-xs md:text-sm text-slate-600 mb-3">
                      <span className="font-semibold">Participants:</span> {conv.participants}
                    </p>

                    <div className="bg-slate-50 p-3 md:p-4 rounded-lg mb-4">
                      <p className="text-sm md:text-base text-slate-700 leading-relaxed">{conv.notes}</p>
                    </div>

                    {conv.next_step && (
                      <div className="bg-blue-50 border border-blue-200 p-3 md:p-4 rounded-lg">
                        <p className="text-xs md:text-sm font-semibold text-blue-900">Next Step:</p>
                        <p className="text-sm md:text-base text-blue-800 mt-1">{conv.next_step}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button className="mt-8 w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-sm md:text-base">
                + Log New Conversation
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 md:p-12 text-center">
              <p className="text-2xl mb-4">📭</p>
              <p className="text-slate-600">
                {companies.length === 0 ? 'No conversations found' : 'Select a company to view conversations'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
