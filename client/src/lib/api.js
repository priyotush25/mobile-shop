const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let refresh = null;
export const setRefresher = (fn) => { refresh = fn; };

export async function api(path, { method = 'GET', body } = {}, retried = false) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  // Expired JWT: get a new one from the Firebase session and retry once
  if (res.status === 401 && !retried && refresh && path !== '/auth/firebase') {
    await refresh();
    return api(path, { method, body }, true);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
