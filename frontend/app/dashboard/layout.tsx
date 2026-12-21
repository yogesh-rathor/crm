import { ReactNode } from 'react'
import AppTopNav from '../components/AppTopNav'
import Sidebar from '../components/Sidebar'
import AuthGate from '../components/AuthGate'
import MobileBottomNav from '../components/MobileBottomNav'

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <AuthGate>
      <div className="min-h-screen">
        <AppTopNav />
        <Sidebar />
        <main className="min-h-screen w-full pb-24 pt-14 md:pb-0 md:pt-0">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </AuthGate>
  )
}
