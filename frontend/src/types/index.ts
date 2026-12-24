import type {
  BackendAccountType,
  BackendRole,
  BackendTransactionType,
} from './api';

export type TransactionType = 'credit' | 'debit';
export type TransactionStatus = 'completed' | 'pending' | 'reconciled';
export type AccountType =
  | BackendAccountType
  | 'Savings'
  | 'Current'
  | 'Cash'
  | 'UPI'
  | 'Checking'
  | 'Operating'
  | 'Payroll'
  | 'Treasury'
  | 'Credit Card';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: BackendRole;
}

export interface Company {
  id: string;
  name: string;
  accountType?: BackendAccountType;
  contactPerson?: string;
  email: string;
  status?: boolean;
  createdAt: string;
  updatedAt?: string;
  // Optional display fields kept for UI compatibility
  code: string;
  taxId: string;
  currency: string;
  address: string;
  phone: string;
  accountCount?: number;
}

export interface BankAccount {
  id: string;
  companyId: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  accountType: AccountType;
  currency: string;
  currentBalance: number;
  initialBalance: number;
  routingNumber?: string;
  swiftCode?: string;
  todayDebit: number;
  todayCredit: number;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Transaction {
  id: string;
  companyId: string;
  companyName?: string;
  bankAccountId: string;
  accountName?: string;
  date: string; // YYYY-MM-DD
  time?: string;
  type: TransactionType;
  backendType?: BackendTransactionType;
  category: string;
  purpose: string;
  paidToReceivedFrom: string;
  amount: number;
  paymentAmount?: number;
  balanceAfter?: number;
  referenceNo: string;
  paymentMethod: string;
  status: TransactionStatus;
  notes?: string;
}

export interface DashboardSummary {
  totalBalance: number;
  todayCredit: number;
  todayDebit: number;
  accounts: {
    accountId: number;
    accountName: string;
    accountType: string;
    currentBalance: number;
  }[];
  recentTransactions: {
    transactionId: number;
    date: string;
    partyName: string;
    accountName: string;
    transactionType: string;
    amount: number;
  }[];
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  description: string;
  budget?: number;
}

export interface Budget {
  id: string;
  categoryId: string;
  companyId: string;
  period: string; // YYYY-MM
  allocatedAmount: number;
  spentAmount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  phone: string;
  title: string;
  preferredCurrency: string;
  notifications: {
    emailAlerts: boolean;
    largeTransactions: boolean;
    weeklyDigest: boolean;
    dailySummary: boolean;
  };
}

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
  decimalPlaces: number;
  defaultLandingPage: string;
  companyName: string;
  fiscalYearStart: string;
  autoReconciliation: boolean;
}
