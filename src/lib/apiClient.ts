const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const TOKEN_KEY = 'skyrovix_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalized = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const res = await fetch(`${API_BASE}${normalized}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `API request failed (${res.status})`);
  }
  return data as T;
}

export function getAdminPortalUrl(): string {
  if (import.meta.env.VITE_ADMIN_PORTAL_URL) {
    return import.meta.env.VITE_ADMIN_PORTAL_URL;
  }
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return `http://${window.location.hostname}:3005/admin`;
  }
  return 'https://skyrovix.in/admin';
}

export function getInternshipPortalUrl(): string {
  if (import.meta.env.VITE_INTERNSHIP_URL) {
    return import.meta.env.VITE_INTERNSHIP_URL;
  }
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return `http://${window.location.hostname}:3005`;
  }
  return 'https://skyrovix.in';
}

const REF_ATTR_KEY = 'skyrovix_ref_attribution';

export interface StoredReferralAttribution {
  code: string;
  platform?: string;
  campaignSlug?: string;
  attributionToken?: string;
  landingUrl?: string;
  capturedAt: string;
  expiresAt: string;
}

export function getStoredReferralAttribution(): StoredReferralAttribution | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(REF_ATTR_KEY);
    if (!raw) {
      const legacy = window.localStorage.getItem('skyrovix_pending_ref');
      if (legacy && legacy.trim()) {
        return {
          code: legacy.trim().toUpperCase(),
          capturedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        };
      }
      return null;
    }
    const parsed = JSON.parse(raw) as StoredReferralAttribution;
    if (!parsed?.code || !parsed?.expiresAt) return null;
    if (Date.now() > new Date(parsed.expiresAt).getTime()) {
      window.localStorage.removeItem(REF_ATTR_KEY);
      window.localStorage.removeItem('skyrovix_pending_ref');
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveReferralAttribution(next: StoredReferralAttribution, preserveFirstTouch = true) {
  if (typeof window === 'undefined') return;
  try {
    const existing = getStoredReferralAttribution();
    if (preserveFirstTouch && existing && existing.code) {
      // Update missing token/landing fields for the same referrer, never overwrite an active first-touch referrer
      if (existing.code === next.code && !existing.attributionToken && next.attributionToken) {
        window.localStorage.setItem(REF_ATTR_KEY, JSON.stringify({ ...existing, ...next }));
      }
      return;
    }
    window.localStorage.setItem(REF_ATTR_KEY, JSON.stringify(next));
    window.localStorage.setItem('skyrovix_pending_ref', next.code);
  } catch {
    // ignore storage errors
  }
}

export function clearReferralAttribution() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(REF_ATTR_KEY);
    window.localStorage.removeItem('skyrovix_pending_ref');
  } catch {
    // ignore storage errors
  }
}

function appendAttributionParams(urlString: string): string {
  try {
    const attr = getStoredReferralAttribution();
    if (!attr?.code) return urlString;
    const url = new URL(urlString);
    if (!url.searchParams.get('ref')) url.searchParams.set('ref', attr.code);
    if (attr.platform && !url.searchParams.get('platform')) url.searchParams.set('platform', attr.platform);
    if (attr.campaignSlug && !url.searchParams.get('c')) url.searchParams.set('c', attr.campaignSlug);
    if (attr.attributionToken && !url.searchParams.get('att')) url.searchParams.set('att', attr.attributionToken);
    return url.toString();
  } catch {
    return urlString;
  }
}

/**
 * Generates a short-lived single-use SSO ticket and redirects cleanly
 * from skyrovix.online -> skyrovix.in without requiring re-login.
 */
export async function navigateToCrossDomain(
  targetBaseUrl: string,
  targetPath = '/'
) {
  const cleanBase = targetBaseUrl.replace(/\/+$/, '');
  const token = getAuthToken();

  try {
    const parsedTarget = new URL(cleanBase);
    const normalizedPath =
      targetPath === '/' && parsedTarget.pathname && parsedTarget.pathname !== '/'
        ? ''
        : targetPath;
    const directUrl = appendAttributionParams(`${cleanBase}${normalizedPath}`);

    if (!token) {
      window.location.href = directUrl;
      return;
    }

    const res = await apiFetch<{ ticket: string }>('/auth/sso-ticket', {
      method: 'POST',
      body: JSON.stringify({ targetOrigin: parsedTarget.origin }),
    });
    const sep = directUrl.includes('?') ? '&' : '?';
    window.location.href = `${directUrl}${sep}sso_ticket=${encodeURIComponent(res.ticket)}`;
  } catch {
    window.location.href = appendAttributionParams(`${cleanBase}${targetPath}`);
  }
}
