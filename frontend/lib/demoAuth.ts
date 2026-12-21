export type UserRole = 'owner' | 'sales' | 'developer' | 'pending';
const ROLES: UserRole[] = ['owner', 'sales', 'developer', 'pending'];

export const AUTH_TOKEN_KEY = 'auth_token';
export const AUTH_SESSION_COOKIE = 'auth_session';

export function isUserRole(role: unknown): role is UserRole {
  return typeof role === 'string' && ROLES.includes(role as UserRole);
}

export function saveAuthSession(token: string, user: { email: string; name: string; role: UserRole }): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (!token.trim()) return false;
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    window.localStorage.setItem('user', JSON.stringify(user));
    window.localStorage.setItem('user_role', user.role);
    window.localStorage.setItem('demo_auth', 'true');
    document.cookie = `${AUTH_SESSION_COOKIE}=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
    return true;
  } catch (err) {
    console.error('Session save error:', err);
    return false;
  }
}

export function clearAuthSession() {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem('user');
    window.localStorage.removeItem('user_role');
    window.localStorage.removeItem('demo_auth');
    document.cookie = `${AUTH_SESSION_COOKIE}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function getUserRole(): UserRole {
  try {
    if (typeof window === 'undefined') return 'pending';
    const role = window.localStorage.getItem('user_role');
    if (isUserRole(role)) return role;
    const stored = window.localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored) as { role?: UserRole };
      if (isUserRole(parsed.role)) return parsed.role;
    }
  } catch {
    return 'pending';
  }
  return 'pending';
}

export function canAccessPath(role: UserRole, pathname: string): boolean {
  if (role === 'owner') return pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  if (pathname === '/dashboard') return true;
  if (pathname === '/dashboard/search') return role !== 'pending';
  if (role === 'developer' && pathname === '/dashboard/projects/new') return false;
  if (role === 'developer' && (pathname === '/dashboard/developers/new' || pathname === '/dashboard/developers/assignments/new')) return false;
  if (role === 'pending') return false;

  const allowedRoots: Record<'sales' | 'developer', string[]> = {
    sales: ['/dashboard/sales', '/dashboard/clients', '/dashboard/tasks'],
    developer: ['/dashboard/projects', '/dashboard/developer-progress', '/dashboard/developers', '/dashboard/tasks'],
  };
  return allowedRoots[role].some((root) => pathname === root || pathname.startsWith(`${root}/`));
}
export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    return token && token.trim() ? token : null;
  } catch {
    return null;
  }
}
