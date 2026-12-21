import { Suspense } from 'react'
import EntryExperience from './components/EntryExperience'

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-[#09090B]" />}>
      <EntryExperience />
    </Suspense>
  )
}
