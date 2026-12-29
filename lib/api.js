export const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export const getToken = () => { try { return localStorage.getItem('token'); } catch { return null; } };
export const setToken = (token) => {
  try { token ? localStorage.setItem('token', token) : localStorage.removeItem('token'); } catch { /* storage blocked */ }
};

export async function api(path, { body, method, headers } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${API}/api${path}`, {
      method: method || (body ? 'POST' : 'GET'),
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. It may be waking up; try again in a minute.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) { setToken(null); location.reload(); }
    const details = data.error?.details?.map((d) => `${d.field}: ${d.message}`).join(', ');
    throw new Error(details || data.error?.message || `Request failed (${res.status})`);
  }
  return data;
}

const TZ = 'Asia/Dhaka';
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const clock = (iso) => new Date(iso).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export const dateTime = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' });
