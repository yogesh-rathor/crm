'use client'

import { useState, type ReactNode } from 'react'
import AppTopNav from '../components/AppTopNav'
import Sidebar from '../components/Sidebar'
import AuthGate from '../components/AuthGate'
import MobileBottomNav from '../components/MobileBottomNav'

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <AuthGate>
      <div className="min-h-screen">
        <AppTopNav collapsed={sidebarCollapsed} />
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
        />
        <main className={`min-h-screen pb-24 pt-14 transition-[margin,width] duration-200 md:pb-0 md:pt-14 ${sidebarCollapsed ? 'md:ml-[68px] md:w-[calc(100%_-_68px)]' : 'md:ml-[220px] md:w-[calc(100%_-_220px)]'}`}>
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </AuthGate>
  )
}
