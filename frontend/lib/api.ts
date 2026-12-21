export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export interface LeadRecord {
  id: string
  company: string
  contact: string
  email: string
  phone?: string
  deal_value: number
  currency?: string
  stage: string
  probability: number
  status: string
  client_id?: string | null
  client_code?: string | null
  notes?: string
  source?: string
  last_contact?: string
  next_followup?: string
  conversations?: number
  created_at?: string
}

export interface FollowUpRecord {
  id: string
  company: string
  contact: string
  due_date: string
  status: string
  type: string
  notes: string
  priority: string
  deal_value?: string
  currency?: string
  client_id?: string | null
  project_id?: string | null
  assigned_to?: string | null
  last_contact?: string
  created_at: string
  updated_at: string
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window === 'undefined' ? null : window.localStorage.getItem('auth_token')
  if (!token) throw new Error('Your session has expired. Please sign in again.')

  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new Error('Unable to reach the server. Please check your internet connection or try again.')
  }
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const rawDetail = payload?.detail
    const detail = typeof rawDetail === 'string'
      ? rawDetail
      : Array.isArray(rawDetail)
        ? rawDetail.map((item: { loc?: unknown[]; msg?: unknown }) => {
          const location = Array.isArray(item?.loc) ? item.loc.filter((part) => part !== 'body').join('.') : ''
          const message = typeof item?.msg === 'string' ? item.msg : 'Invalid value'
          return location ? `${location}: ${message}` : message
        }).join('; ') || `Request failed (${response.status})`
        : `Request failed (${response.status})`
    throw new Error(detail)
  }
  return payload as T
}

export const api = {
  get: <T = unknown>(path: string) => apiFetch<T>(path),
  post: <T = unknown>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T = unknown>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T = unknown>(path: string) => apiFetch<T>(path, { method: 'DELETE' }),
  getLeads: () => apiFetch<LeadRecord[]>('/leads'),
  createLead: (data: unknown) => apiFetch<Record<string, unknown>>('/leads', { method: 'POST', body: JSON.stringify(data) }),
  updateLead: (id: string, data: unknown) => apiFetch<Record<string, unknown>>(`/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  convertLead: (id: string) => apiFetch<{ lead: LeadRecord; client: Record<string, unknown> }>(`/leads/${id}/convert`, { method: 'POST' }),
  deleteLead: (id: string) => apiFetch<{ message: string }>(`/leads/${id}`, { method: 'DELETE' }),
  getClients: () => apiFetch<Record<string, unknown>[]>('/clients'),
  getProjects: () => apiFetch<Record<string, unknown>[]>('/projects'),
  getFollowUps: () => apiFetch<FollowUpRecord[]>('/followups'),
  getConversations: () => apiFetch<Record<string, unknown>[]>('/conversations'),
}
