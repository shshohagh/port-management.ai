import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { auth } from './firebase';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : '');

export const httpClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return Promise.reject(new Error('You appear to be offline. Please check your internet connection.'));
    }

    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        const token = await currentUser.getIdToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Proceed without token when refreshing fails in offline/preview scenarios
      }
    }
    return config;
  },
  (error: unknown) => Promise.reject(error)
);

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (!error.response) {
      return Promise.reject(new Error(error.message || 'Network error while reaching ERP server.'));
    }
    const message = error.response.data?.message || `Request failed with status ${error.response.status}`;
    return Promise.reject(new Error(message));
  }
);

export function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}
