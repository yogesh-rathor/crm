'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { List, Search, SlidersHorizontal, TableProperties, X } from 'lucide-react'

export type ListView = 'list' | 'kanban'

type ModuleListShellProps = {
  title: string
  description: string
  createHref?: string
  createLabel?: string
  search: string
  onSearchChange: (value: string) => void
  view: ListView
  onViewChange: (view: ListView) => void
  filters: ReactNode
  children: ReactNode
}

export default function ModuleListShell({
  title,
  description,
  createHref,
  createLabel,
  search,
  onSearchChange,
  view,
  onViewChange,
  filters,
  children,
}: ModuleListShellProps) {
  const [filtersOpen, setFiltersOpen] = useState(true)

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#09090B] dark:text-zinc-100">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">{title}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">{description}</p>
          </div>
          {createHref && createLabel && (
            <Link href={createHref} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              <span aria-hidden="true" className="text-lg leading-none">+</span>{createLabel}
            </Link>
          )}
        </header>

        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-[#3F3F46] dark:text-zinc-300 dark:hover:bg-[#1A1A1E]">
            {filtersOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
            Filters
          </button>
          <div role="group" aria-label="List view" className="flex rounded-lg border border-slate-200 p-0.5 dark:border-[#3F3F46]">
            <button type="button" onClick={() => onViewChange('list')} aria-pressed={view === 'list'} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm ${view === 'list' ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-[#1A1A1E]'}`}>
              <List className="h-4 w-4" />List
            </button>
            <button type="button" onClick={() => onViewChange('kanban')} aria-pressed={view === 'kanban'} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm ${view === 'kanban' ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-[#1A1A1E]'}`}>
              <TableProperties className="h-4 w-4" />Kanban
            </button>
          </div>
          <label className="relative min-w-[180px] flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-[#3F3F46] dark:bg-[#09090B] dark:text-zinc-100 dark:focus:ring-blue-950" />
          </label>
        </div>

        <div className={`grid items-start gap-4 ${filtersOpen ? 'lg:grid-cols-[230px_minmax(0,1fr)]' : 'grid-cols-1'}`}>
          {filtersOpen && (
            <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
              <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-zinc-100">Filter records</h2>
              <div className="space-y-5">{filters}</div>
            </aside>
          )}
          <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
            {children}
          </section>
        </div>
      </div>
    </div>
  )
}
