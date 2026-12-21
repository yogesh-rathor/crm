'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { CURRENCY_OPTIONS, type CurrencyCode, getWorkspaceCurrency } from '@/lib/money'

export default function NewLeadPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    company: '',
    contact: '',
    email: '',
    phone: '',
    deal_value: '',
    currency: 'INR' as CurrencyCode,
    stage: 'Qualification',
    probability: '50',
    status: 'active',
    notes: '',
    source: '',
  })

  useEffect(() => {
    setFormData((current) => ({ ...current, currency: getWorkspaceCurrency() }))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate required fields
      if (!formData.company || !formData.contact || !formData.email) {
        setError('Company, Contact Name, and Email are required')
        setLoading(false)
        return
      }

      // Prepare data for submission
      const submitData = {
        company: formData.company,
        contact: formData.contact,
        email: formData.email,
        phone: formData.phone || null,
        deal_value: formData.deal_value ? parseFloat(formData.deal_value) : 0,
        currency: formData.currency,
        stage: formData.stage,
        probability: parseInt(formData.probability) || 50,
        status: formData.status,
        notes: formData.notes || null,
        source: formData.source || null,
      }

      const result = (await api.createLead(submitData)) as { error?: string } | undefined

      if (!result || result.error) {
        setError(result?.error || 'Failed to create lead')
        setLoading(false)
        return
      }

      // Success - redirect to leads page
      router.push('/dashboard/sales/leads')
    } catch (err) {
      setError('An error occurred while creating the lead')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 text-slate-900 dark:from-[#09090B] dark:to-[#111114] dark:text-zinc-100 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard/sales/leads"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm mb-4 inline-block"
          >
            ← Back to Leads
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-zinc-100 md:text-4xl">Add New Lead</h1>
          <p className="mt-2 text-slate-600 dark:text-zinc-400">Create a new sales lead to track in your CRM</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/50">
            <p className="font-medium text-red-800 dark:text-red-300">Error</p>
            <p className="mt-1 text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-md dark:border-[#27272A] dark:bg-[#111114] md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Company Name *
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g., Acme Corp"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Contact Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Contact Person *
              </label>
              <input
                type="text"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                placeholder="e.g., John Smith"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g., john@acme.com"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g., +1 (555) 123-4567"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Deal Value */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Deal Value
              </label>
              <input
                type="number"
                name="deal_value"
                value={formData.deal_value}
                onChange={handleChange}
                placeholder="e.g., 50000"
                min="0"
                step="1000"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100"
                aria-label="Deal value currency"
              >
                {CURRENCY_OPTIONS.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}
              </select>
            </div>

            {/* Stage */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Stage
              </label>
              <select
                name="stage"
                value={formData.stage}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Qualification">Qualification</option>
                <option value="Discovery">Discovery</option>
                <option value="Proposal">Proposal</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            {/* Probability */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Win Probability (%)
              </label>
              <input
                type="number"
                name="probability"
                value={formData.probability}
                onChange={handleChange}
                min="0"
                max="100"
                step="5"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Source */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Lead Source
              </label>
              <select
                name="source"
                value={formData.source}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select source...</option>
                <option value="Referral">Referral</option>
                <option value="Cold Call">Cold Call</option>
                <option value="Email Campaign">Email Campaign</option>
                <option value="Website">Website</option>
                <option value="Trade Show">Trade Show</option>
                <option value="Social Media">Social Media</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="active">Active</option>
                <option value="warm">Warm</option>
                <option value="cold">Cold</option>
                <option value="closed_won">Closed Won</option>
                <option value="closed_lost">Closed Lost</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-zinc-300">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add any additional notes about this lead..."
              rows={4}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-8">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed font-semibold transition-colors"
            >
              {loading ? 'Creating Lead...' : 'Create Lead'}
            </button>
            <Link
              href="/dashboard/sales/leads"
              className="flex-1 px-6 py-3 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 font-semibold text-center transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
