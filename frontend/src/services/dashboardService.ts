import { dashboardApi } from '../api/dashboardApi';
import type { BankAccount, DashboardSummary, Transaction } from '../types';
import type { DashboardResponse } from '../types/api';

export function mapDashboardAccount(
  acc: DashboardResponse['accounts'][number]
): BankAccount {
  return {
    id: String(acc.accountId),
    companyId: '',
    bankName: acc.accountName,
    accountName: acc.accountName,
    accountNumber: `AC-${String(acc.accountId).padStart(4, '0')}`,
    accountType: acc.accountType as BankAccount['accountType'],
    currency: 'INR',
    currentBalance: Number(acc.currentBalance ?? 0),
    initialBalance: Number(acc.currentBalance ?? 0),
    todayDebit: 0,
    todayCredit: 0,
    color: '#2563eb',
    isActive: true,
    createdAt: '',
  };
}

export function mapRecentTransaction(
  tx: DashboardResponse['recentTransactions'][number]
): Transaction {
  const isCredit = String(tx.transactionType).toUpperCase() === 'CREDIT';
  return {
    id: String(tx.transactionId),
    companyId: '',
    bankAccountId: '',
    accountName: tx.accountName,
    date: tx.date,
    type: isCredit ? 'credit' : 'debit',
    backendType: isCredit ? 'CREDIT' : 'DEBIT',
    category: 'General',
    purpose: '-',
    paidToReceivedFrom: tx.partyName,
    amount: Number(tx.amount ?? 0),
    referenceNo: `TXN-${tx.transactionId}`,
    paymentMethod: 'Bank Transfer',
    status: 'completed',
  };
}

export const dashboardService = {
  getSummary: async (companyId?: number | string): Promise<DashboardSummary> => {
    const data = await dashboardApi.getSummary(companyId);
    return {
      totalBalance: Number(data.totalBalance ?? 0),
      todayCredit: Number(data.todayCredit ?? 0),
      todayDebit: Number(data.todayDebit ?? 0),
      accounts: Array.isArray(data.accounts) ? data.accounts : [],
      recentTransactions: Array.isArray(data.recentTransactions)
        ? data.recentTransactions
        : [],
    };
  },
};
