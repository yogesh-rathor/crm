import Link from 'next/link'

export default function DeveloperProgressPage() {
  return (
    <div className="min-h-screen bg-[#f6f7f9] px-6 py-8 sm:px-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Team</p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Developer progress</h1>
      <section className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <h2 className="text-lg font-semibold text-slate-900">No progress records yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">Progress tracking will appear here when developer assignments and task updates are connected to your workspace.</p>
        <Link href="/dashboard/developers" className="mt-5 inline-flex btn-secondary">View developers</Link>
      </section>
    </div>
  )
}
