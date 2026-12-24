// Exact Java Spring Boot DTOs and Entity response interfaces

export type BackendRole = 'ADMIN' | 'USER';
export type BackendAccountType = 'SAVING' | 'CURRENT' | 'OVERDRAFT';
export type BackendTransactionType = 'DEBIT' | 'CREDIT';

export interface BackendApiResponse<T = null> {
  success: boolean;
  message: string;
  data: T;
}

export interface BackendValidationErrorResponse {
  success: boolean;
  message: string;
  errors: string[];
}

export interface UserDto {
  id: number;
  name: string;
  email: string;
  role: BackendRole;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: BackendRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: UserDto;
}

export interface CompanyRequest {
  companyName: string;
  accountType: BackendAccountType;
  contactPerson?: string;
  email: string;
}

export interface BackendCompany {
  id: number;
  companyName: string;
  accountType: BackendAccountType;
  contactPerson: string | null;
  email: string | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
  accounts?: unknown[];
}

export interface AccountRequest {
  companyId: number;
  accountName: string;
  accountType: BackendAccountType;
  openingBalance: number;
}

export interface AccountResponse {
  accountId: number;
  companyId: number;
  accountName: string;
  accountType: BackendAccountType;
  openingBalance: number;
  currentBalance: number;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRequest {
  transactionType: BackendTransactionType;
  accountId: number;
  companyId: number;
  companyName: string;
  paymentAmount: number;
  date: string; // YYYY-MM-DD
  paidTo: string;
  expenseCategory: string;
  amount: number;
  remarkDescription?: string;
}

export interface TransactionResponse {
  transactionId: number;
  transactionType: BackendTransactionType;
  accountId: number;
  companyId: number;
  companyName: string;
  paymentAmount: number;
  date: string;
  paidTo: string;
  expenseCategory: string;
  amount: number;
  remarkDescription: string | null;
}

export interface AccountSummary {
  accountId: number;
  accountName: string;
  accountType: string;
  currentBalance: number;
}

export interface RecentTransactionResponse {
  transactionId: number;
  date: string;
  partyName: string;
  accountName: string;
  transactionType: string;
  amount: number;
}

export interface DashboardResponse {
  totalBalance: number;
  todayCredit: number;
  todayDebit: number;
  accounts: AccountSummary[];
  recentTransactions: RecentTransactionResponse[];
}
