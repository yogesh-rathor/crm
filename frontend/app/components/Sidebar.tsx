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
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Code2,
  CheckSquare,
  FolderKanban,
  Home,
  LayoutGrid,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  Target,
  Timer,
  TrendingDown,
  Users,
  Wallet,
  X,
} from 'lucide-react'

interface MenuItem {
  icon: LucideIcon
  label: string
  path: string
  submenu: { label: string; path: string }[] | null
  exact?: boolean
}

const desktopItems: { icon: LucideIcon; label: string; path: string }[] = [
  { icon: Target, label: 'Leads', path: '/dashboard/sales/leads' },
  { icon: Building2, label: 'Clients', path: '/dashboard/clients' },
  { icon: FolderKanban, label: 'Projects', path: '/dashboard/projects' },
  { icon: ClipboardCheck, label: 'Tasks', path: '/dashboard/tasks' },
  { icon: Code2, label: 'Developers', path: '/dashboard/developers' },
  { icon: Wallet, label: 'Payments', path: '/dashboard/payments' },
  { icon: Receipt, label: 'Expenses', path: '/dashboard/expenses' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
]

export default function Sidebar({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean
  onToggleCollapse: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()

  const [userRole, setUserRole] = useState<UserRole>('pending')
  const [moduleSearch, setModuleSearch] = useState('')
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
  const visibleDesktopItems = desktopItems
    .filter((item) => canAccessPath(userRole, item.path))
    .filter((item) => item.label.toLowerCase().includes(moduleSearch.trim().toLowerCase()))

  useEffect(() => {
    const parentPath = ['/dashboard/sales', '/dashboard/clients', '/dashboard/projects', '/dashboard/developers', '/dashboard/developer-progress', '/dashboard/payments', '/dashboard/expenses', '/dashboard/analytics', '/dashboard/settings']
      .find((path) => pathname === path || pathname.startsWith(`${path}/`))
    setExpandedMenu(parentPath || null)
  }, [pathname])

  return (
    <>
    <aside className={`fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-slate-700 bg-[#1E293B] text-white shadow-xl transition-[width] duration-200 md:flex ${collapsed ? 'w-[68px]' : 'w-[220px]'}`}>
      <div className={`flex h-16 shrink-0 items-center border-b border-slate-700 ${collapsed ? 'justify-between px-1' : 'justify-between px-4'}`}>
        <Link href="/dashboard" title="StudioCRM" className="flex min-w-0 items-center gap-2">
          <span className={`flex shrink-0 items-center justify-center rounded-lg bg-blue-500 font-bold text-white ${collapsed ? 'h-7 w-7 text-xs' : 'h-8 w-8 text-sm'}`}>S</span>
          {!collapsed && <span className="truncate text-lg font-bold tracking-tight">Studio<span className="text-blue-300">CRM</span></span>}
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-300 transition hover:bg-[#334155] hover:text-white"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-3">
        <nav aria-label="Primary navigation" className="space-y-1 px-2">
          <Link
            href="/dashboard"
            title={collapsed ? 'Home' : undefined}
            className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${collapsed ? 'justify-center px-0' : ''} ${isActive('/dashboard', true) ? 'bg-[#334155] text-white' : 'text-slate-200 hover:bg-[#334155]/70 hover:text-white'}`}
          >
            <HomeIcon />
            {!collapsed && <span>Home</span>}
          </Link>
          <Link
            href="/dashboard/analytics"
            title={collapsed ? 'Reports' : undefined}
            className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${collapsed ? 'justify-center px-0' : ''} ${isActive('/dashboard/analytics') ? 'bg-[#334155] text-white' : 'text-slate-200 hover:bg-[#334155]/70 hover:text-white'}`}
          >
            <BarChart3 className={`h-[18px] w-[18px] shrink-0 ${isActive('/dashboard/analytics') ? 'text-pink-300' : 'text-pink-400'}`} strokeWidth={1.8} />
            {!collapsed && <span>Reports</span>}
          </Link>
        </nav>

        <div className="mx-3 my-3 border-t border-slate-600" />

        <div className={`${collapsed ? 'px-2' : 'px-3'}`}>
          <div className={`flex h-9 items-center gap-2 ${collapsed ? 'justify-center' : ''}`} title={collapsed ? 'Modules' : undefined}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-pink-500 text-white">
              <LayoutGrid className="h-4 w-4" strokeWidth={1.8} />
            </span>
            {!collapsed && <span className="text-sm font-semibold text-pink-100">Modules</span>}
          </div>

          {!collapsed && (
            <label className="relative mt-2 block">
              <span className="sr-only">Search modules</span>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={1.8} />
              <input
                type="search"
                value={moduleSearch}
                onChange={(event) => setModuleSearch(event.target.value)}
                placeholder="Search"
                className="h-9 w-full rounded-lg border border-slate-600 bg-[#243246] pl-8 pr-2 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
              />
            </label>
          )}
        </div>

        <nav aria-label="Modules" className="mt-2 space-y-0.5 px-2">
          {visibleDesktopItems.map(({ icon: Icon, label, path }) => {
            const active = isActive(path)
            return (
              <Link
                key={path}
                href={path}
                title={collapsed ? label : undefined}
                className={`group flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${collapsed ? 'justify-center px-0' : ''} ${active ? 'bg-[#334155] font-semibold text-white' : 'text-slate-300 hover:bg-[#334155]/70 hover:text-white'}`}
              >
                <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-blue-200' : 'text-slate-400 group-hover:text-slate-200'}`} strokeWidth={1.8} />
                {!collapsed && <span>{label}</span>}
              </Link>
            )
          })}
          {!collapsed && visibleDesktopItems.length === 0 && (
            <p className="px-3 py-3 text-xs text-slate-400">No matching modules</p>
          )}
        </nav>
      </div>
    </aside>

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
    </>
  )
}

function HomeIcon() {
  return <Home className="h-[18px] w-[18px] shrink-0 text-blue-300" strokeWidth={1.8} />
}
