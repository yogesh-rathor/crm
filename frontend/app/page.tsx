'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        if (token) {
          setIsAuthenticated(true)
          router.push('/dashboard')
        } else {
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error('Auth check failed:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800">
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center text-white mb-12">
          <h1 className="text-5xl font-bold mb-4">Client Management CRM</h1>
          <p className="text-xl text-blue-100">Manage your app development agency clients with ease</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="space-y-6 text-white">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 h-12 w-12 flex items-center justify-center rounded-lg bg-blue-500">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 7H7v6h6V7z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Manage Clients</h3>
                  <p className="text-blue-100">Keep track of all your clients in one place</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 h-12 w-12 flex items-center justify-center rounded-lg bg-blue-500">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 7H7v6h6V7z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Track Projects</h3>
                  <p className="text-blue-100">Monitor projects and their status in real-time</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 h-12 w-12 flex items-center justify-center rounded-lg bg-blue-500">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 7H7v6h6V7z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Secure & Fast</h3>
                  <p className="text-blue-100">Built with security and performance in mind</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Get Started</h2>
            <div className="space-y-4">
              <button
                onClick={() => router.push('/auth/login')}
                className="w-full btn-primary"
              >
                Sign In
              </button>
              <button
                onClick={() => router.push('/auth/signup')}
                className="w-full btn-secondary"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
