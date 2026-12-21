'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { usePathname } from 'next/navigation'

export const THEME_STORAGE_KEY = 'theme'
export const THEME_CHANGE_EVENT = 'themechange'

export function getStoredTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'light'
  return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: 'dark' | 'light') {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  localStorage.setItem(THEME_STORAGE_KEY, theme)
  window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: theme }))
}

export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light')

  useEffect(() => {
    setTheme(getStoredTheme())

    const onChange = () => setTheme(getStoredTheme())
    window.addEventListener(THEME_CHANGE_EVENT, onChange)
    return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange)
  }, [])

  const toggleTheme = () => {
    const next = getStoredTheme() === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  return { theme, toggleTheme }
}

export function ThemeToggleButton({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 shadow-sm transition-colors duration-200 hover:border-zinc-400 hover:text-zinc-950 dark:border-[#27272A] dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white ${className}`}
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4" strokeWidth={2} />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={2} />
      )}
    </button>
  )
}

export default function ThemeToggle() {
  const pathname = usePathname()
  if (pathname.startsWith('/dashboard')) return null
  return <ThemeToggleButton className="fixed right-4 top-4 z-50 backdrop-blur" />
}
