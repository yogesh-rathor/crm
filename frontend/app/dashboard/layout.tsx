import { ReactNode } from 'react'
import Sidebar from '../components/Sidebar'
import AuthGate from '../components/AuthGate'

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <AuthGate>
      <div className="flex">
        <Sidebar />
        <main className="ml-0 min-h-screen w-full pt-14 md:ml-64 md:pt-0">
          {children}
        </main>
      </div>
    </AuthGate>
  )
}
