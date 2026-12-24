import { accountApi } from '../api/accountApi';
import type { BankAccount } from '../types';
import type { AccountRequest, AccountResponse } from '../types/api';

const ACCOUNT_COLORS: Record<string, string> = {
  SAVING: '#2563eb',
  CURRENT: '#059669',
  OVERDRAFT: '#d97706',
};

export function mapAccountResponse(a: AccountResponse): BankAccount {
  return {
    id: String(a.accountId),
    companyId: String(a.companyId),
    bankName: a.accountName,
    accountName: a.accountName,
    accountNumber: `AC-${String(a.accountId).padStart(4, '0')}`,
    accountType: a.accountType,
    currency: 'INR',
    currentBalance: Number(a.currentBalance ?? 0),
    initialBalance: Number(a.openingBalance ?? 0),
    todayDebit: 0,
    todayCredit: 0,
    color: ACCOUNT_COLORS[a.accountType] || '#2563eb',
    isActive: a.status,
    createdAt: a.createdAt || '',
    updatedAt: a.updatedAt,
  };
}

export const accountService = {
  getByCompany: async (companyId: number | string): Promise<BankAccount[]> => {
    const accounts = await accountApi.getByCompanyId(companyId);
    return Array.isArray(accounts)
      ? accounts.map(mapAccountResponse).filter((acc) => acc.isActive !== false)
      : [];
  },

  getAllForCompanies: async (companyIds: string[]): Promise<BankAccount[]> => {
    if (companyIds.length === 0) return [];
    const results = await Promise.all(
      companyIds.map((companyId) => accountService.getByCompany(companyId))
    );
    return results.flat();
  },

  create: async (payload: AccountRequest): Promise<BankAccount> => {
    const created = await accountApi.create(payload);
    return mapAccountResponse(created);
  },

  update: async (id: number | string, payload: AccountRequest): Promise<BankAccount> => {
    const updated = await accountApi.update(id, payload);
    return mapAccountResponse(updated);
  },

  deactivate: async (id: number | string): Promise<void> => {
    await accountApi.deactivate(id);
  },
};
