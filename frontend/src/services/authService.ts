import { authApi } from '../api/authApi';
import {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  clearStoredAuth,
  getStoredToken,
} from '../api/axiosInstance';
import type { AuthUser } from '../types';
import type { LoginRequest, LoginResponse, RegisterRequest, UserDto } from '../types/api';

function saveAuthSession(token: string, user: UserDto): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payloadJson = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(payloadJson) as { exp?: number };
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return false;
  }
}

export const authService = {
  register: async (payload: RegisterRequest): Promise<{ message: string; user: UserDto }> => {
    const response = await authApi.register(payload);
    if (!response.success) {
      throw new Error(response.message || 'Registration failed');
    }
    return {
      message: response.message || 'User registered successfully',
      user: response.data,
    };
  },

  login: async (payload: LoginRequest): Promise<{ token: string; user: AuthUser; message: string }> => {
    const response: LoginResponse = await authApi.login(payload);
    if (!response.success || !response.token) {
      throw new Error(response.message || 'Login failed: missing token');
    }
    saveAuthSession(response.token, response.user);
    return {
      token: response.token,
      user: response.user,
      message: response.message || 'Login successful',
    };
  },

  logout: async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      clearStoredAuth();
    }
  },

  getToken: (): string | null => {
    const token = getStoredToken();
    if (!token) return null;
    if (isTokenExpired(token)) {
      clearStoredAuth();
      return null;
    }
    return token;
  },

  getUser: (): AuthUser | null => {
    const token = authService.getToken();
    if (!token) return null;
    return getStoredUser();
  },
};
