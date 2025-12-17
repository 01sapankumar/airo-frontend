const BASE = (import.meta.env.VITE_BASE_URL || '').replace(/\/$/, '');

function buildUrl(path) {
  // Allow absolute URLs
  if (/^https?:\/\//i.test(path)) return path;
  // Ensure single leading slash on path
  let p = path.startsWith('/') ? path : `/${path}`;
  // Avoid duplicate /api when BASE already ends with /api and path starts with /api
  if (BASE.endsWith('/api') && /^\/api(\/|$)/.test(p)) {
    p = p.replace(/^\/api/, '');
  }
  return `${BASE}${p}`;
}

export async function api(path, { method = 'GET', body, token, headers = {} } = {}) {
  const res = await fetch(buildUrl(path), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const message = typeof data === 'string' ? data : data?.message || 'Request failed';
    throw new Error(message);
  }
  return data;
}

export function getBaseUrl() {
  return BASE;
}

export async function apiForm(path, { method = 'POST', formData, token, headers = {} } = {}) {
  const res = await fetch(buildUrl(path), {
    method,
    headers: {
      // Do not set Content-Type for FormData; browser will set boundary
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: formData,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const message = typeof data === 'string' ? data : data?.message || 'Request failed';
    throw new Error(message);
  }
  return data;
}
