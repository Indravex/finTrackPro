import axiosInstance from './axiosInstance';
import type {
  BackendApiResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserDto,
} from '../types/api';

export const authApi = {
  register: async (payload: RegisterRequest): Promise<BackendApiResponse<UserDto>> => {
    const { data } = await axiosInstance.post<BackendApiResponse<UserDto>>(
      '/api/auth/register',
      payload
    );
    return data;
  },

  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const { data } = await axiosInstance.post<LoginResponse>(
      '/api/auth/login',
      payload
    );
    return data;
  },

  logout: async (): Promise<BackendApiResponse<null>> => {
    const { data } = await axiosInstance.post<BackendApiResponse<null>>(
      '/api/auth/logout'
    );
    return data;
  },
};
