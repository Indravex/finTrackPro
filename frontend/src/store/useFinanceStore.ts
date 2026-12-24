import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Company,
  BankAccount,
  Transaction,
  Category,
  DashboardSummary,
  AppSettings,
} from '../types';
import type {
  AccountRequest,
  CompanyRequest,
  TransactionRequest,
} from '../types/api';
import { DEFAULT_CATEGORIES } from '../constants/categories';

const DEFAULT_SETTINGS: AppSettings = {
  currency: 'INR',
  currencySymbol: '₹',
  dateFormat: 'DD/MM/YYYY',
  decimalPlaces: 0,
  defaultLandingPage: '/dashboard',
  companyName: 'FinTrack Pro',
  fiscalYearStart: 'April',
  autoReconciliation: true,
};
import { companyService } from '../services/companyService';
import { accountService } from '../services/accountService';
import { transactionService } from '../services/transactionService';
import {
  dashboardService,
  mapRecentTransaction,
} from '../services/dashboardService';

interface FinanceState {
  // Backend-backed Data
  companies: Company[];
  selectedCompanyId: string; // 'all' or numeric company id string
  bankAccounts: BankAccount[];
  dashboard: DashboardSummary | null;
  transactions: Transaction[];
  sessionTransactions: Transaction[];
  categories: Category[];
  settings: AppSettings;
  sidebarCollapsed: boolean;

  // Loading & Error States
  isLoadingCompanies: boolean;
  isLoadingAccounts: boolean;
  isLoadingDashboard: boolean;
  companiesError: string | null;
  accountsError: string | null;
  dashboardError: string | null;

  // UI modal helpers
  isAddTransactionOpen: boolean;
  isQuickAddOpen: boolean;
  editingTransaction: Transaction | null;

  // UI Actions
  setSelectedCompanyId: (id: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setAddTransactionOpen: (isOpen: boolean, editingTx?: Transaction | null) => void;
  setQuickAddOpen: (isOpen: boolean) => void;

  // Backend Fetch Actions
  fetchCompanies: () => Promise<Company[]>;
  fetchCompanyById: (id: string | number) => Promise<Company>;
  fetchAccounts: (companyId?: string, knownCompanies?: Company[]) => Promise<BankAccount[]>;
  fetchDashboard: (companyId?: string) => Promise<DashboardSummary>;
  refreshAll: (companyId?: string) => Promise<void>;

  // Backend Mutations
  createCompany: (payload: CompanyRequest) => Promise<{ company: Company; message: string }>;
  updateCompany: (id: string | number, payload: CompanyRequest) => Promise<{ message: string }>;
  deactivateCompany: (id: string | number) => Promise<{ message: string }>;

  createAccount: (payload: AccountRequest) => Promise<BankAccount>;
  updateAccount: (id: string | number, payload: AccountRequest) => Promise<BankAccount>;
  deactivateAccount: (id: string | number) => Promise<void>;

  createTransaction: (
    payload: TransactionRequest
  ) => Promise<{ transaction: Transaction; message: string }>;

  // Local Preferences & Categories
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updated: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Auth cleanup
  clearFinanceData: () => void;
}

function mergeTransactions(
  dashboard: DashboardSummary | null,
  sessionTransactions: Transaction[],
  accounts: BankAccount[],
  companies: Company[]
): Transaction[] {
  const sessionById = new Map<string, Transaction>();
  sessionTransactions.forEach((tx) => {
    sessionById.set(tx.id, tx);
  });

  const merged: Transaction[] = [];
  const seenIds = new Set<string>();

  if (dashboard?.recentTransactions) {
    for (const recent of dashboard.recentTransactions) {
      const id = String(recent.transactionId);
      seenIds.add(id);
      const rich = sessionById.get(id);
      if (rich) {
        merged.push(rich);
      } else {
        const mapped = mapRecentTransaction(recent);
        const matchedAccount = accounts.find(
          (a) => a.accountName === recent.accountName || a.bankName === recent.accountName
        );
        if (matchedAccount) {
          mapped.bankAccountId = matchedAccount.id;
          mapped.companyId = matchedAccount.companyId;
          const matchedComp = companies.find((c) => c.id === matchedAccount.companyId);
          if (matchedComp) mapped.companyName = matchedComp.name;
        }
        merged.push(mapped);
      }
    }
  }

  for (const sessionTx of sessionTransactions) {
    if (!seenIds.has(sessionTx.id)) {
      merged.unshift(sessionTx);
    }
  }

  return merged;
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      companies: [],
      selectedCompanyId: 'all',
      bankAccounts: [],
      dashboard: null,
      transactions: [],
      sessionTransactions: [],
      categories: DEFAULT_CATEGORIES,
      settings: DEFAULT_SETTINGS,
      sidebarCollapsed: false,

      isLoadingCompanies: false,
      isLoadingAccounts: false,
      isLoadingDashboard: false,
      companiesError: null,
      accountsError: null,
      dashboardError: null,

      isAddTransactionOpen: false,
      isQuickAddOpen: false,
      editingTransaction: null,

      setSelectedCompanyId: (id) => {
        set({ selectedCompanyId: id });
      },

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      setAddTransactionOpen: (isOpen, editingTx = null) =>
        set({ isAddTransactionOpen: isOpen, editingTransaction: editingTx }),

      setQuickAddOpen: (isOpen) => set({ isQuickAddOpen: isOpen }),

      fetchCompanies: async () => {
        set({ isLoadingCompanies: true, companiesError: null });
        try {
          const companies = await companyService.getAll();
          const currentSelected = get().selectedCompanyId;
          const validSelection =
            currentSelected === 'all' ||
            companies.some((c) => c.id === currentSelected)
              ? currentSelected
              : 'all';

          set({
            companies,
            selectedCompanyId: validSelection,
            isLoadingCompanies: false,
          });
          return companies;
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Failed to load companies';
          set({ isLoadingCompanies: false, companiesError: msg });
          throw err;
        }
      },

      fetchCompanyById: async (id) => {
        return companyService.getById(id);
      },

      fetchAccounts: async (companyIdOverride, knownCompanies) => {
        const state = get();
        const targetCompanyId = companyIdOverride ?? state.selectedCompanyId;
        const companiesList = knownCompanies ?? state.companies;

        set({ isLoadingAccounts: true, accountsError: null });
        try {
          let accounts: BankAccount[] = [];
          if (targetCompanyId && targetCompanyId !== 'all') {
            accounts = await accountService.getByCompany(targetCompanyId);
          } else if (companiesList.length > 0) {
            accounts = await accountService.getAllForCompanies(
              companiesList.map((c) => c.id)
            );
          }

          const mergedTx = mergeTransactions(
            get().dashboard,
            get().sessionTransactions,
            accounts,
            companiesList
          );

          set({
            bankAccounts: accounts,
            transactions: mergedTx,
            isLoadingAccounts: false,
          });
          return accounts;
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Failed to load accounts';
          set({ isLoadingAccounts: false, accountsError: msg });
          throw err;
        }
      },

      fetchDashboard: async (companyIdOverride) => {
        const state = get();
        const targetCompanyId = companyIdOverride ?? state.selectedCompanyId;

        set({ isLoadingDashboard: true, dashboardError: null });
        try {
          const dashboard = await dashboardService.getSummary(targetCompanyId);
          const mergedTx = mergeTransactions(
            dashboard,
            get().sessionTransactions,
            get().bankAccounts,
            get().companies
          );
          set({
            dashboard,
            transactions: mergedTx,
            isLoadingDashboard: false,
          });
          return dashboard;
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Failed to load dashboard';
          set({ isLoadingDashboard: false, dashboardError: msg });
          throw err;
        }
      },

      refreshAll: async (companyIdOverride) => {
        const companies = await get().fetchCompanies();
        const targetId = companyIdOverride ?? get().selectedCompanyId;
        await Promise.all([
          get().fetchAccounts(targetId, companies),
          get().fetchDashboard(targetId),
        ]);
      },

      createCompany: async (payload) => {
        const result = await companyService.create(payload);
        await get().refreshAll();
        return result;
      },

      updateCompany: async (id, payload) => {
        const result = await companyService.update(id, payload);
        await get().fetchCompanies();
        return result;
      },

      deactivateCompany: async (id) => {
        const result = await companyService.deactivate(id);
        const wasSelected = get().selectedCompanyId === String(id);
        if (wasSelected) {
          set({ selectedCompanyId: 'all' });
        }
        await get().refreshAll(wasSelected ? 'all' : get().selectedCompanyId);
        return result;
      },

      createAccount: async (payload) => {
        const created = await accountService.create(payload);
        await Promise.all([
          get().fetchAccounts(),
          get().fetchDashboard(),
        ]);
        return created;
      },

      updateAccount: async (id, payload) => {
        const updated = await accountService.update(id, payload);
        await Promise.all([
          get().fetchAccounts(),
          get().fetchDashboard(),
        ]);
        return updated;
      },

      deactivateAccount: async (id) => {
        await accountService.deactivate(id);
        await Promise.all([
          get().fetchAccounts(),
          get().fetchDashboard(),
        ]);
      },

      createTransaction: async (payload) => {
        const result = await transactionService.create(payload);
        const updatedSessionTx = [result.transaction, ...get().sessionTransactions];
        set({
          sessionTransactions: updatedSessionTx,
          isAddTransactionOpen: false,
          editingTransaction: null,
        });
        await Promise.all([
          get().fetchAccounts(),
          get().fetchDashboard(),
        ]);
        return result;
      },

      addCategory: (catData) => {
        const newCat: Category = {
          ...catData,
          id: `cat-${Date.now()}`,
        };
        set((state) => ({
          categories: [...state.categories, newCat],
        }));
      },

      updateCategory: (id, updated) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updated } : c
          ),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
      },

      updateSettings: (settings) => {
        set((state) => ({
          settings: { ...state.settings, ...settings },
        }));
      },

      clearFinanceData: () => {
        set({
          companies: [],
          selectedCompanyId: 'all',
          bankAccounts: [],
          dashboard: null,
          transactions: [],
          sessionTransactions: [],
          companiesError: null,
          accountsError: null,
          dashboardError: null,
          isAddTransactionOpen: false,
          isQuickAddOpen: false,
          editingTransaction: null,
        });
      },
    }),
    {
      name: 'fintrack_pro_prefs_v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        settings: state.settings,
      }),
    }
  )
);
