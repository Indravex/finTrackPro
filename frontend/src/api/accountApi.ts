import axiosInstance from './axiosInstance';
import type { AccountRequest, AccountResponse } from '../types/api';

export const accountApi = {
  getByCompanyId: async (companyId: number | string): Promise<AccountResponse[]> => {
    const { data } = await axiosInstance.get<AccountResponse[]>('/api/accounts', {
      params: { companyId },
    });
    return data;
  },

  create: async (payload: AccountRequest): Promise<AccountResponse> => {
    const { data } = await axiosInstance.post<AccountResponse>(
      '/api/accounts',
      payload
    );
    return data;
  },

  update: async (
    id: number | string,
    payload: AccountRequest
  ): Promise<AccountResponse> => {
    const { data } = await axiosInstance.put<AccountResponse>(
      `/api/accounts/${id}`,
      payload
    );
    return data;
  },

  deactivate: async (id: number | string): Promise<void> => {
    await axiosInstance.delete(`/api/accounts/${id}`);
  },
};
