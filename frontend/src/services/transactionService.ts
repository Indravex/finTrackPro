import { transactionApi } from '../api/transactionApi';
import type { Transaction } from '../types';
import type { TransactionRequest, TransactionResponse } from '../types/api';

export function mapTransactionResponse(tx: TransactionResponse): Transaction {
  const isCredit = tx.transactionType === 'CREDIT';
  return {
    id: String(tx.transactionId),
    companyId: String(tx.companyId),
    companyName: tx.companyName,
    bankAccountId: String(tx.accountId),
    date: tx.date,
    type: isCredit ? 'credit' : 'debit',
    backendType: tx.transactionType,
    category: tx.expenseCategory || 'General',
    purpose: tx.remarkDescription || tx.expenseCategory || '-',
    paidToReceivedFrom: tx.paidTo,
    amount: Number(tx.amount ?? 0),
    paymentAmount: Number(tx.paymentAmount ?? tx.amount ?? 0),
    referenceNo: `TXN-${tx.transactionId}`,
    paymentMethod: 'Bank Transfer',
    status: 'completed',
    notes: tx.remarkDescription || undefined,
  };
}

export const transactionService = {
  create: async (
    payload: TransactionRequest
  ): Promise<{ transaction: Transaction; message: string }> => {
    const response = await transactionApi.create(payload);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to create transaction');
    }
    return {
      transaction: mapTransactionResponse(response.data),
      message: response.message || 'Transaction created successfully',
    };
  },
};
