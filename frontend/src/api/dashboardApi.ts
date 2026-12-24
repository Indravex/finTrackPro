import axiosInstance from './axiosInstance';
import type { DashboardResponse } from '../types/api';

export const dashboardApi = {
  getSummary: async (companyId?: number | string): Promise<DashboardResponse> => {
    const params =
      companyId !== undefined && companyId !== 'all' && companyId !== ''
        ? { companyId }
        : undefined;
    const { data } = await axiosInstance.get<DashboardResponse>('/api/dashboard', {
      params,
    });
    return data;
  },
};
