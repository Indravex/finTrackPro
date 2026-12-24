import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  Landmark,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { useToast } from '../context/ToastContext';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { BankAccountCard } from '../components/dashboard/BankAccountCard';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { AccountStatementModal } from '../components/modals/AccountStatementModal';
import { AccountDetailsModal } from '../components/modals/AccountDetailsModal';
import { BankAccountModal } from '../components/modals/BankAccountModal';
import { mapDashboardAccount } from '../services/dashboardService';
import type { BankAccount } from '../types';
import { formatCurrency } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { showInfo } = useToast();
  const {
    companies,
    selectedCompanyId,
    setSelectedCompanyId,
    bankAccounts,
    dashboard,
    transactions,
    isLoadingDashboard,
    isLoadingAccounts,
    dashboardError,
    refreshAll,
    setAddTransactionOpen,
  } = useFinanceStore();

  const [statementAccount, setStatementAccount] = useState<BankAccount | null>(null);
  const [detailsAccount, setDetailsAccount] = useState<BankAccount | null>(null);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);

  const displayAccounts = useMemo(() => {
    if (selectedCompanyId !== 'all') {
      return bankAccounts.filter((a) => a.companyId === selectedCompanyId);
    }
    if (bankAccounts.length > 0) {
      return bankAccounts;
    }
    if (dashboard?.accounts && dashboard.accounts.length > 0) {
      return dashboard.accounts.map(mapDashboardAccount);
    }
    return [];
  }, [bankAccounts, dashboard, selectedCompanyId]);

  const filteredTransactions = useMemo(() => {
    if (selectedCompanyId === 'all') return transactions;
    const accountNames = new Set(
      displayAccounts.map((a) => a.accountName.toLowerCase())
    );
    return transactions.filter(
      (t) =>
        t.companyId === selectedCompanyId ||
        (t.accountName && accountNames.has(t.accountName.toLowerCase()))
    );
  }, [transactions, selectedCompanyId, displayAccounts]);

  const totalBalance = dashboard?.totalBalance ?? 0;
  const todayCredit = dashboard?.todayCredit ?? 0;
  const todayDebit = dashboard?.todayDebit ?? 0;

  const currentFormattedDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  }, []);

  const isLoading = isLoadingDashboard || isLoadingAccounts;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-8">
      {/* 1. Page Header & Toolbar matching Figma */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5 font-normal">
            Financial overview · {currentFormattedDate}
          </p>
        </div>

        {/* Company filter and Add Transaction button */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 text-xs font-normal px-3 py-2 pr-8 rounded-lg shadow-xs hover:border-slate-300 focus:outline-none cursor-pointer appearance-none"
            >
              <option value="all">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>

          <button
            onClick={() => refreshAll()}
            disabled={isLoading}
            title="Refresh dashboard"
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setAddTransactionOpen(true)}
            className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs transition-colors focus:outline-none shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Error State Banner */}
      {dashboardError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{dashboardError}</span>
          </div>
          <button
            onClick={() => refreshAll()}
            className="px-3 py-1 bg-white border border-rose-200 rounded-lg font-semibold hover:bg-rose-100 transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2. Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Balance"
          amount={isLoadingDashboard && !dashboard ? '—' : formatCurrency(totalBalance)}
          subtitle={
            selectedCompanyId === 'all'
              ? 'Across all accounts'
              : 'Selected company accounts'
          }
          amountColor="black"
          icon={
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-base">
              💰
            </div>
          }
        />

        <SummaryCard
          title="Today's Credit"
          amount={isLoadingDashboard && !dashboard ? '—' : formatCurrency(todayCredit)}
          subtitle="Today's inflow"
          amountColor="green"
          icon={
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <ArrowUp className="w-4 h-4" />
            </div>
          }
        />

        <SummaryCard
          title="Today's Debit"
          amount={isLoadingDashboard && !dashboard ? '—' : formatCurrency(todayDebit)}
          subtitle="Today's outflow"
          amountColor="red"
          icon={
            <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <ArrowDown className="w-4 h-4" />
            </div>
          }
        />

        <SummaryCard
          title="Accounts Overview"
          amount={isLoadingDashboard && !dashboard ? '—' : String(displayAccounts.length)}
          subtitle={`${filteredTransactions.length} recent transactions`}
          amountColor="black"
          icon={
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Landmark className="w-4 h-4" />
            </div>
          }
        />
      </div>

      {/* 3. Bank Accounts Section */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Bank Accounts</h2>
          <button
            onClick={() => navigate('/bank-accounts')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Manage accounts →
          </button>
        </div>

        {isLoading && displayAccounts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-xs text-slate-400">
            Loading accounts...
          </div>
        ) : displayAccounts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/80 p-8 text-center">
            <p className="text-xs text-slate-500">
              No bank accounts found. Create a company and add a bank account to begin.
            </p>
            <button
              onClick={() => navigate('/bank-accounts')}
              className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Go to Bank Accounts
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {displayAccounts.map((account) => (
              <BankAccountCard
                key={account.id}
                account={account}
                onViewStatement={(acc) => setStatementAccount(acc)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 4. Recent Transactions Section */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Recent Transactions</h2>
          <button
            onClick={() => navigate('/transactions')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            View all →
          </button>
        </div>

        <TransactionTable
          transactions={filteredTransactions}
          companies={companies}
          bankAccounts={displayAccounts}
          showViewAll={false}
          defaultPageSize={8}
        />
      </div>

      {/* Floating Help Circle at Bottom Right */}
      <div className="fixed bottom-6 right-6 z-20">
        <button
          onClick={() =>
            showInfo(
              'FinTrack Pro: Manage corporate companies, bank accounts, and real-time debit/credit transactions.'
            )
          }
          className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-900 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 focus:outline-none"
          title="FinTrack Pro Help"
        >
          <span className="text-xs font-bold">?</span>
        </button>
      </div>

      {/* Modals */}
      {statementAccount && (
        <AccountStatementModal
          isOpen={Boolean(statementAccount)}
          onClose={() => setStatementAccount(null)}
          account={statementAccount}
          transactions={transactions}
          companies={companies}
        />
      )}

      {detailsAccount && (
        <AccountDetailsModal
          isOpen={Boolean(detailsAccount)}
          onClose={() => setDetailsAccount(null)}
          account={detailsAccount}
          company={companies.find((c) => c.id === detailsAccount.companyId)}
          onOpenStatement={() => {
            setStatementAccount(detailsAccount);
            setDetailsAccount(null);
          }}
        />
      )}

      {isAddAccountModalOpen && (
        <BankAccountModal
          isOpen={isAddAccountModalOpen}
          onClose={() => setIsAddAccountModalOpen(false)}
        />
      )}
    </div>
  );
};
