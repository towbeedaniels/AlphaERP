import axios from 'axios';

const api = axios.create({ baseURL: '/api/v1' });

let isRefreshing = false;
let pendingQueue: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = [];

function processQueue(error: unknown, token: string | null) {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  pendingQueue = [];
}

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('auth');
  if (stored) {
    const parsed = JSON.parse(stored);
    config.headers.Authorization = `Bearer ${parsed.accessToken}`;
    config.headers['X-Tenant-ID'] = parsed.user.tenantId;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status !== 401 || original._retry) return Promise.reject(err);
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => pendingQueue.push({ resolve, reject }))
        .then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
    }
    original._retry = true;
    isRefreshing = true;
    try {
      const stored = localStorage.getItem('auth');
      if (!stored) throw new Error('no auth');
      const { refreshToken } = JSON.parse(stored);
      const { data } = await axios.post('/api/v1/auth/refresh', { refresh_token: refreshToken });
      localStorage.setItem('auth', JSON.stringify({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user }));
      processQueue(null, data.accessToken);
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    } catch (refreshError) {
      processQueue(refreshError, null);
      localStorage.removeItem('auth');
      window.location.href = '/login';
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
