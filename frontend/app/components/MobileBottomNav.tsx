'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { BarChart3, CalendarDays, FileText, FolderKanban, Home, MoreHorizontal, ShoppingBag, Users } from 'lucide-react'
import { getUserRole, type UserRole } from '../../lib/demoAuth'

type NavItem = { label: string; href: string; icon: typeof Home }

export default function MobileBottomNav() {
  const pathname = usePathname()
  const [role, setRole] = useState<UserRole>('pending')

  useEffect(() => {
    setRole(getUserRole())
  }, [])

  const ownerItems: NavItem[] = [
    { label: 'Home', href: '/dashboard', icon: Home },
    { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { label: 'Reports', href: '/dashboard/payments', icon: FileText },
    { label: 'Calendar', href: '/dashboard/tasks', icon: CalendarDays },
  ]
  const roleItems: NavItem[] = role === 'owner'
    ? ownerItems
    : role === 'sales'
      ? [
      { label: 'Home', href: '/dashboard', icon: Home },
      { label: 'Sales', href: '/dashboard/sales/leads', icon: ShoppingBag },
      { label: 'Clients', href: '/dashboard/clients', icon: Users },
      { label: 'Tasks', href: '/dashboard/tasks', icon: CalendarDays },
      ]
      : role === 'developer'
        ? [
        { label: 'Home', href: '/dashboard', icon: Home },
        { label: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
        { label: 'Progress', href: '/dashboard/developer-progress', icon: BarChart3 },
        { label: 'Tasks', href: '/dashboard/tasks', icon: CalendarDays },
        ]
        : [{ label: 'Home', href: '/dashboard', icon: Home }]

  const openMore = () => window.dispatchEvent(new Event('studio:open-menu'))

  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur dark:border-[#27272A] dark:bg-[#111114]/95 md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {roleItems.map(({ label, href, icon: Icon }) => {
          const active = href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
          return (
            <Link key={href} href={href} className={`flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-medium transition-colors ${active ? 'text-[#2563EB] dark:text-blue-400' : 'text-slate-500 dark:text-zinc-400'}`}>
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
              <span>{label}</span>
            </Link>
          )
        })}
        <button type="button" onClick={openMore} className="flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-medium text-slate-500 dark:text-zinc-400">
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.8} />
          <span>More</span>
        </button>
      </div>
    </nav>
  )
}
