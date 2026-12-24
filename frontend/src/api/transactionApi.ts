import axiosInstance from './axiosInstance';
import type {
  BackendApiResponse,
  TransactionRequest,
  TransactionResponse,
} from '../types/api';

export const transactionApi = {
  create: async (
    payload: TransactionRequest
  ): Promise<BackendApiResponse<TransactionResponse>> => {
    const { data } = await axiosInstance.post<
      BackendApiResponse<TransactionResponse>
    >('/api/v1/transactions', payload);
    return data;
  },
};
