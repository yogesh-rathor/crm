export const DEMO_EMAIL = 'demo@demo.com'
export const DEFAULT_DEMO_PASSWORD = 'demo1'
export const DEMO_PASSWORD_KEY = 'studio_crm_demo_password'
export const AUTH_SESSION_COOKIE = 'studio_crm_session'

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

export function signInDemo(email: string, password: string): boolean {
  const savedPassword = localStorage.getItem(DEMO_PASSWORD_KEY) || DEFAULT_DEMO_PASSWORD
  if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== savedPassword) return false

  const token = `demo-session-${Date.now()}-${Math.random().toString(36).slice(2)}`
  localStorage.setItem('auth_token', token)
  localStorage.setItem('user', JSON.stringify({ name: 'Demo User', email: DEMO_EMAIL }))
  document.cookie = `${AUTH_SESSION_COOKIE}=${encodeURIComponent(token)}; path=/; SameSite=Lax`
  return true
}

export function updateDemoPassword(currentPassword: string, newPassword: string): boolean {
  const savedPassword = localStorage.getItem(DEMO_PASSWORD_KEY) || DEFAULT_DEMO_PASSWORD
  if (currentPassword !== savedPassword) return false
  localStorage.setItem(DEMO_PASSWORD_KEY, newPassword)
  return true
}

export function clearAuthSession() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user')
  document.cookie = `${AUTH_SESSION_COOKIE}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`
  localStorage.removeItem('demo_auth')
  document.cookie = 'demo_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax'
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(localStorage.getItem('auth_token')) || Boolean(getCookie(AUTH_SESSION_COOKIE))
}
