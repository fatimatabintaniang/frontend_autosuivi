import axios from 'axios';
import { TOKEN_STORAGE_KEY } from '../config/constants';
import { env } from '../config/env';

// En dev avec le proxy Vite (/api -> http://localhost:8080), baseURL reste vide.
// En production, VITE_API_URL pointe vers le serveur backend.
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Injection automatique du jeton JWT Bearer sur chaque requête
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Nettoyage automatique si le jeton devient invalide ou expiré (hors routes d'auth)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    if (error.response?.status === 401 && !requestUrl.includes('/api/auth/')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('autosuivi:unauthorized'));
    }
    return Promise.reject(error);
  },
);

