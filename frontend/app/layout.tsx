import type { Metadata } from 'next'
import './globals.css'
import { ReactNode } from 'react'
import ThemeToggle from './components/ThemeToggle'

export const metadata: Metadata = {
  title: 'StudioCRM - Agency Management',
  description: 'Professional CRM for app development agencies',
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('theme')==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}`,
          }}
        />
      </head>
      <body>
        <ThemeToggle />
        <main className="min-h-screen w-full">{children}</main>
      </body>
    </html>
  )
}
