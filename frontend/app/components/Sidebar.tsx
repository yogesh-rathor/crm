'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { canAccessPath, clearAuthSession, getUserRole, type UserRole } from '../../lib/demoAuth'
import { ThemeToggleButton } from './ThemeToggle'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Banknote,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Code2,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  Timer,
  TrendingDown,
  Users,
  X,
} from 'lucide-react'

interface MenuItem {
  icon: LucideIcon
  label: string
  path: string
  submenu: { label: string; path: string }[] | null
  exact?: boolean
}

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const [userRole, setUserRole] = useState<UserRole>('pending')
  useEffect(() => {
    setUserRole(getUserRole())
  }, [])
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const openMenu = () => setMobileOpen(true)
    window.addEventListener('studio:open-menu', openMenu)
    return () => window.removeEventListener('studio:open-menu', openMenu)
  }, [])

  const isActive = (path: string, exact = false) =>
    exact ? pathname === path : pathname === path || pathname.startsWith(path + '/')

  const toggleMenu = (menu: string) => {
    setExpandedMenu(expandedMenu === menu ? null : menu)
  }

  const handleLogout = () => {
    clearAuthSession()
    router.replace('/auth/login')
  }

  const menuItems: MenuItem[] = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      path: '/dashboard',
      submenu: null,
      exact: true,
    },
    {
      icon: ShoppingBag,
      label: 'Sales & Follow-up',
      path: '/dashboard/sales',
      submenu: [
        { label: 'Sales Leads', path: '/dashboard/sales/leads' },
        { label: 'Sales Pipeline', path: '/dashboard/sales/pipeline' },
        { label: 'Follow-ups', path: '/dashboard/sales/follow-ups' },
        { label: 'Conversations', path: '/dashboard/sales/conversations' },
        { label: 'Import from Excel', path: '/dashboard/sales/excel-import' }
      ]
    },
    {
      icon: Users,
      label: 'Clients',
      path: '/dashboard/clients',
      submenu: [
        { label: 'All Clients', path: '/dashboard/clients' },
        { label: 'Add Client', path: '/dashboard/clients/new' }
      ]
    },
    {
      icon: ClipboardList,
      label: 'Projects',
      path: '/dashboard/projects',
      submenu: [
        { label: 'All Projects', path: '/dashboard/projects' },
        { label: 'Add Project', path: '/dashboard/projects/new' },
        { label: 'Progress', path: '/dashboard/projects/progress' }
      ]
    },
    {
      icon: CheckSquare,
      label: 'Tasks',
      path: '/dashboard/tasks',
      submenu: null,
    },
    {
      icon: Code2,
      label: 'Developers',
      path: '/dashboard/developers',
      submenu: [
        { label: 'All Developers', path: '/dashboard/developers' },
        { label: 'Add Developer', path: '/dashboard/developers/new' },
        { label: 'Assignments', path: '/dashboard/developers/assignments' }
      ]
    },
    {
      icon: Timer,
      label: 'Developer Progress',
      path: '/dashboard/developer-progress',
      submenu: [
        { label: 'Progress Tracker', path: '/dashboard/developer-progress' },
        { label: 'Hours Logged', path: '/dashboard/developer-progress/hours' },
        { label: 'Performance', path: '/dashboard/developer-progress/performance' }
      ]
    },
    {
      icon: Banknote,
      label: 'Payments',
      path: '/dashboard/payments',
      submenu: [
        { label: 'Developer Payments', path: '/dashboard/payments/developer' },
        { label: 'Client Payments', path: '/dashboard/payments/client' },
        { label: 'API Payments', path: '/dashboard/payments/api' },
        { label: 'Backend Payments', path: '/dashboard/payments/backend' }
      ]
    },
    {
      icon: TrendingDown,
      label: 'Expenses',
      path: '/dashboard/expenses',
      submenu: [
        { label: 'All Expenses', path: '/dashboard/expenses' },
        { label: 'Add Expense', path: '/dashboard/expenses/new' },
        { label: 'By Category', path: '/dashboard/expenses/category' }
      ]
    },
    {
      icon: BarChart3,
      label: 'Analytics',
      path: '/dashboard/analytics',
      submenu: [
        { label: 'Overview', path: '/dashboard/analytics' },
        { label: 'Revenue', path: '/dashboard/analytics/revenue' },
        { label: 'Expenses', path: '/dashboard/analytics/expenses' }
      ]
    },
    {
      icon: Settings,
      label: 'Settings',
      path: '/dashboard/settings',
      submenu: [
        { label: 'General Settings', path: '/dashboard/settings' },
        { label: 'Team / Roles', path: '/dashboard/settings#team-roles' },
      ],
    }
  ]

  const visibleMenuItems = menuItems.filter((item) => canAccessPath(userRole, item.path))

  useEffect(() => {
    const parentPath = ['/dashboard/sales', '/dashboard/clients', '/dashboard/projects', '/dashboard/developers', '/dashboard/developer-progress', '/dashboard/payments', '/dashboard/expenses', '/dashboard/analytics', '/dashboard/settings']
      .find((path) => pathname === path || pathname.startsWith(`${path}/`))
    setExpandedMenu(parentPath || null)
  }, [pathname])

  return (
    <div className={`sleek-scroll fixed left-0 top-0 z-40 w-full overflow-y-auto bg-[#09090B] text-white shadow-xl transition-all md:hidden ${mobileOpen ? 'max-h-screen' : 'max-h-14'}`}>
      {/* Logo */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#27272A] bg-[#09090B] px-5 py-3 md:block md:px-6 md:py-6">
        <Link href="/dashboard" className="block">
          <h1 className="text-lg font-bold tracking-tight text-white md:text-2xl">Studio<span className="text-blue-500">CRM</span></h1>
          <p className="mt-0.5 hidden text-xs text-zinc-500 md:block">Agency workspace</p>
        </Link>
        <button className="rounded-lg p-1.5 text-zinc-300 transition-colors hover:bg-[#27272A] hover:text-white md:hidden" aria-expanded={mobileOpen} aria-label="Toggle navigation" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={2} /> : <Menu className="h-5 w-5" strokeWidth={2} />}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="sleek-scroll flex-1 space-y-1 overflow-y-auto p-3 md:p-4">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path, item.exact)
          return (
            <div key={item.path}>
              {item.submenu ? (
                <>
                  <button
                    onClick={() => toggleMenu(item.path)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors ${
                      active
                        ? 'bg-[#2563eb] text-white'
                        : 'text-zinc-400 hover:bg-[#111114] hover:text-zinc-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    {expandedMenu === item.path ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" strokeWidth={2} />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" strokeWidth={2} />
                    )}
                  </button>

                  {/* Submenu */}
                  {expandedMenu === item.path && (
                    <div className="mt-1 ml-5 space-y-1 border-l border-[#27272A] pl-3">
                      {item.submenu.filter((subitem) => canAccessPath(userRole, subitem.path)).map((subitem) => (
                        <Link
                          key={subitem.path}
                          href={subitem.path}
                          onClick={() => setMobileOpen(false)}
                          className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                            isActive(subitem.path)
                              ? 'bg-[#2563eb] text-white font-semibold'
                              : 'text-zinc-500 hover:bg-[#111114] hover:text-zinc-100'
                          }`}
                        >
                          {subitem.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                    active
                      ? 'bg-[#2563eb] text-white font-semibold'
                      : 'text-zinc-400 hover:bg-[#111114] hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              )}
            </div>
          )
        })}
      </nav>

      {/* Logout Button */}
      <div className="flex shrink-0 items-center gap-3 border-t border-[#27272A] bg-[#09090B] p-4">
        <button
          onClick={handleLogout}
          className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-400 transition-colors hover:bg-[#111114] hover:text-white"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
          Sign out
        </button>
        <ThemeToggleButton />
      </div>
    </div>
  )
}
