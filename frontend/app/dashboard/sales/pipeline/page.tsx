'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

interface Lead {
  id: string
  company: string
  contact: string
  deal_value: number
  stage: string
  probability: number
  status: string
}

export default function SalesPipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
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

  const stages = ['Qualification', 'Discovery', 'Proposal', 'Negotiation']

  const getLeadsByStage = (stage: string) => leads.filter(l => l.stage === stage)

  const calculateStageValue = (stage: string) => {
    return getLeadsByStage(stage).reduce((sum, lead) => sum + (lead.deal_value || 0), 0)
  }

  const totalValue = leads.reduce((sum, lead) => sum + (lead.deal_value || 0), 0)

  const stageColors: { [key: string]: { bg: string; border: string; text: string; bar: string } } = {
    'Qualification': { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-700', bar: 'bg-blue-500' },
    'Discovery': { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-700', bar: 'bg-blue-500' },
    'Proposal': { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-700', bar: 'bg-yellow-500' },
    'Negotiation': { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', bar: 'bg-green-500' }
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8">
        <p className="text-slate-600">Loading pipeline...</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 pb-20 md:pb-8">
      <h1 className="text-2xl md:text-4xl font-bold text-slate-800 mb-8">📊 Sales Pipeline</h1>
      {loadError && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}

      {/* Total Value Card */}
      <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-emerald-200 p-4 md:p-8 mb-8">
        <p className="text-slate-600 text-sm md:text-base font-semibold">Total Pipeline Value</p>
        <p className="text-4xl md:text-5xl font-bold text-emerald-600 mt-2 md:mt-3">${(totalValue / 1000).toFixed(0)}K</p>
        <p className="text-slate-600 mt-2 md:mt-3 text-sm md:text-base">Across {leads.length} deals</p>
      </div>

      {/* Pipeline Stages - Mobile Optimized */}
      <div className="space-y-4 md:space-y-6">
        {stages.map((stage) => {
          const stageLeads = getLeadsByStage(stage)
          const stageValue = calculateStageValue(stage)
          const percentage = totalValue > 0 ? (stageValue / totalValue) * 100 : 0
          const color = stageColors[stage]

          return (
            <div key={stage} className="bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-4 md:p-6">
              <div className="flex justify-between items-center mb-3 md:mb-4">
                <h2 className="text-lg md:text-2xl font-bold text-slate-800">{stage}</h2>
                <span className={`font-bold text-lg md:text-xl ${color.text}`}>
                  ${(stageValue / 1000).toFixed(0)}K
                </span>
              </div>

              {/* Progress Bar */}
              <div className={`w-full ${color.bg} border-2 ${color.border} rounded-lg p-3 md:p-4 mb-4`}>
                <div className="w-full bg-slate-200 rounded-full h-2 md:h-3">
                  <div
                    className={`${color.bar} h-2 md:h-3 rounded-full transition-all`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Deals Count */}
              <p className="text-sm md:text-base text-slate-700 font-semibold mb-4">
                {stageLeads.length} deal{stageLeads.length !== 1 ? 's' : ''}
              </p>

              {/* Deals Grid */}
              {stageLeads.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {stageLeads.map((deal) => (
                    <div
                      key={deal.id}
                      className={`p-3 md:p-4 rounded-lg border-2 ${color.border} hover:shadow-md transition`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 text-sm md:text-base truncate">{deal.company}</p>
                          <p className="text-xs md:text-sm text-slate-600">{deal.contact}</p>
                        </div>
                        <p className={`font-bold text-sm md:text-base ${color.text} whitespace-nowrap ml-2`}>
                          ${deal.deal_value?.toLocaleString()}
                        </p>
                      </div>
                      <button className="text-xs md:text-sm text-blue-600 hover:underline">View Details →</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Expected Outcomes */}
      {leads.length > 0 && (
        <div className="mt-8 bg-white rounded-lg md:rounded-xl shadow-sm md:shadow-md border border-slate-200 p-4 md:p-6">
          <h3 className="text-lg md:text-2xl font-bold text-slate-800 mb-6">📈 Expected Outcomes</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-slate-700 text-sm md:text-base">Expected Wins (60%)</span>
                <span className="font-bold text-emerald-600 text-sm md:text-base">${(totalValue * 0.6 / 1000).toFixed(0)}K</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 md:h-3">
                <div className="bg-emerald-500 h-2 md:h-3 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-slate-700 text-sm md:text-base">Possible Losses (40%)</span>
                <span className="font-bold text-orange-600 text-sm md:text-base">${(totalValue * 0.4 / 1000).toFixed(0)}K</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 md:h-3">
                <div className="bg-orange-500 h-2 md:h-3 rounded-full" style={{ width: '40%' }}></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
