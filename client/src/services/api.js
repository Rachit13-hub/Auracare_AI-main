import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  withCredentials: true,
});

// Attach token from localStorage
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL || ''}/api/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/auth';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  logout: () => api.post('/auth/logout'),
};

// Analysis
export const analysisApi = {
  upload: (formData) => api.post('/analysis/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  get: (id) => api.get(`/analysis/${id}`),
  getHistory: (params) => api.get('/analysis/history', { params }),
  getProgress: () => api.get('/analysis/progress'),
  delete: (id) => api.delete(`/analysis/${id}`),
};

// Routines
export const routineApi = {
  getLatest: () => api.get('/routines/latest'),
  generate: (analysisId) => api.post('/routines/generate', { analysisId }),
  update: (id, data) => api.put(`/routines/${id}`, data),
  getHistory: () => api.get('/routines/history'),
};

// Products
export const productApi = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  getRecommendations: (analysisId) => api.get(`/products/recommendations/${analysisId}`),
};

// Tracking
export const trackingApi = {
  getCalendar: (month) => api.get('/tracking/calendar', { params: { month } }),
  checkIn: (data) => api.post('/tracking/checkin', data),
  getStats: () => api.get('/tracking/stats'),
  getToday: () => api.get('/tracking/today'),
};

// Chat
export const chatApi = {
  getSessions: () => api.get('/chat/sessions'),
  createSession: () => api.post('/chat/sessions'),
  deleteSession: (id) => api.delete(`/chat/sessions/${id}`),
  getHistory: (sessionId) => api.get('/chat/history', { params: sessionId ? { sessionId } : {} }),
  clearHistory: (sessionId) => api.delete('/chat/history', { params: sessionId ? { sessionId } : {} }),
  sendMessage: async (content, analysisContextId, onChunk, sessionId) => {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ content, analysisContextId, sessionId }),
    });

    const contentType = response.headers.get('content-type');
    if (contentType?.includes('text/event-stream')) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.text) { fullText += data.text; onChunk?.(data.text); }
            } catch {}
          }
        }
      }
      return { content: fullText };
    } else {
      const data = await response.json();
      return { ...(data.message || {}), sessionId: data.sessionId };
    }
  },
};
