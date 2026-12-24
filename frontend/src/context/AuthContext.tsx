import React, { createContext, useCallback, useEffect, useState } from 'react';
import { registerUnauthorizedHandler, clearStoredAuth } from '../api/axiosInstance';
import { authService } from '../services/authService';
import type { AuthUser } from '../types';
import type { LoginRequest, RegisterRequest, UserDto } from '../types/api';

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<{ message: string; user: UserDto }>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(() => authService.getToken());
  const [user, setUser] = useState<AuthUser | null>(() => authService.getUser());
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const storedToken = authService.getToken();
    const storedUser = authService.getUser();
    setToken(storedToken);
    setUser(storedUser);
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      clearStoredAuth();
      setToken(null);
      setUser(null);
    });
  }, []);

  const login = useCallback(async (payload: LoginRequest) => {
    const result = await authService.login(payload);
    setToken(result.token);
    setUser(result.user);
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    return authService.register(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        isInitializing,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
