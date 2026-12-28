import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type {
  BackendApiResponse,
  BackendValidationErrorResponse,
} from '../types/api';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const TOKEN_STORAGE_KEY = 'fintrack_jwt_token';
export const USER_STORAGE_KEY = 'fintrack_auth_user';

export interface NormalizedApiError extends Error {
  status?: number;
  validationErrors?: string[];
  originalError?: unknown;
  isDuplicate?: boolean;
}

type UnauthorizedHandler = () => void;
type ErrorNotificationHandler = (message: string, status?: number) => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let errorNotificationHandler: ErrorNotificationHandler | null = null;

// Deduplicate identical error messages within a short window (ms)
const recentErrors = new Map<string, number>();
const DEDUPE_WINDOW_MS = 2500;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export function registerErrorNotificationHandler(
  handler: ErrorNotificationHandler
): () => void {
  errorNotificationHandler = handler;
  return () => {
    if (errorNotificationHandler === handler) {
      errorNotificationHandler = null;
    }
  };
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearStoredAuth(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

function shouldNotifyError(key: string): boolean {
  const now = Date.now();
  const lastSeen = recentErrors.get(key);
  if (lastSeen && now - lastSeen < DEDUPE_WINDOW_MS) {
    return false;
  }
  recentErrors.set(key, now);
  return true;
}

function cleanBackendMessage(rawMessage?: string): string {
  if (!rawMessage) return 'An unexpected server error occurred.';
  return rawMessage.replace(/^Something went wrong:\s*/i, '').trim();
}

export function extractApiError(error: unknown): NormalizedApiError {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<
      BackendApiResponse<unknown> | BackendValidationErrorResponse | { message?: string }
    >;
    const status = axiosError.response?.status;
    const data = axiosError.response?.data;

    if (!axiosError.response) {
      const msg =
        axiosError.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : `Unable to reach backend server (${API_BASE_URL}). Please ensure the Spring Boot server is running.`;
      const normalized: NormalizedApiError = new Error(msg);
      normalized.status = 0;
      normalized.originalError = error;
      return normalized;
    }

    let message = 'Request failed.';
    let validationErrors: string[] | undefined;
    const isDataObject = data !== null && typeof data === 'object';

    if (typeof data === 'string' && data.trim()) {
      message = cleanBackendMessage(data);
    } else if (status === 400 && isDataObject && 'errors' in data && Array.isArray(data.errors)) {
      validationErrors = data.errors;
      message =
        data.errors.length > 0
          ? data.errors.join(' • ')
          : data.message || 'Validation failed.';
    } else if (status === 401) {
      message =
        (isDataObject && 'message' in data && data.message) ||
        'Session expired or unauthorized. Please sign in again.';
    } else if (status === 403) {
      message =
        (isDataObject && 'message' in data && data.message) ||
        'You do not have permission to perform this action.';
    } else if (status === 500) {
      const rawMsg = isDataObject && 'message' in data ? data.message : undefined;
      message = cleanBackendMessage(rawMsg);
    } else if (isDataObject && 'message' in data && data.message) {
      message = cleanBackendMessage(data.message);
    }

    const normalized: NormalizedApiError = new Error(message);
    normalized.status = status;
    normalized.validationErrors = validationErrors;
    normalized.originalError = error;
    return normalized;
  }

  if (error instanceof Error) {
    return error as NormalizedApiError;
  }

  return new Error('An unexpected error occurred.');
}

// In Vite dev mode, requests to `/api/...` are proxied to VITE_API_BASE_URL
// to avoid Spring Security CORS preflight rejections when SecurityConfig lacks `.cors()`.
const resolvedBaseURL = import.meta.env.DEV ? '' : API_BASE_URL;

export const axiosInstance = axios.create({
  baseURL: resolvedBaseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(extractApiError(error))
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const normalized = extractApiError(error);
    const status = normalized.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      clearStoredAuth();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    // Allow callers to opt out of global error toast if they show inline validation
    const skipToast = Boolean(
      (error.config as InternalAxiosRequestConfig & { skipErrorToast?: boolean })
        ?.skipErrorToast
    );

    if (!skipToast && errorNotificationHandler) {
      const dedupeKey = `${status ?? 'net'}:${normalized.message}`;
      if (shouldNotifyError(dedupeKey)) {
        errorNotificationHandler(normalized.message, status);
      } else {
        normalized.isDuplicate = true;
      }
    }

    return Promise.reject(normalized);
  }
);

export default axiosInstance;
