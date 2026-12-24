import React, { useState, useMemo } from 'react';
import {
  Plus,
  FileText,
  Edit2,
  Trash2,
  LayoutGrid,
  List,
  Info,
  AlertCircle,
  RefreshCw,
  Loader2,
  Landmark,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { useToast } from '../context/ToastContext';
import { BankAccountCard } from '../components/dashboard/BankAccountCard';
import { BankAccountModal } from '../components/modals/BankAccountModal';
import { AccountStatementModal } from '../components/modals/AccountStatementModal';
import { AccountDetailsModal } from '../components/modals/AccountDetailsModal';
import { PageHeader } from '../components/common/PageHeader';
import type { BankAccount } from '../types';
import { formatCurrency } from '../utils/formatters';

export const BankAccountsPage: React.FC = () => {
  const {
    bankAccounts,
    companies,
    selectedCompanyId,
    transactions,
    isLoadingAccounts,
    accountsError,
    fetchAccounts,
    deactivateAccount,
  } = useFinanceStore();
  const { showSuccess } = useToast();

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [statementAccount, setStatementAccount] = useState<BankAccount | null>(null);
  const [detailsAccount, setDetailsAccount] = useState<BankAccount | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredAccounts = useMemo(() => {
    if (selectedCompanyId === 'all') return bankAccounts;
    return bankAccounts.filter((a) => a.companyId === selectedCompanyId);
  }, [bankAccounts, selectedCompanyId]);

  const totalBalance = useMemo(() => {
    return filteredAccounts.reduce((sum, a) => sum + a.currentBalance, 0);
  }, [filteredAccounts]);

  const totalTodayCredit = useMemo(() => {
    return filteredAccounts.reduce((sum, a) => sum + a.todayCredit, 0);
  }, [filteredAccounts]);

  const totalTodayDebit = useMemo(() => {
    return filteredAccounts.reduce((sum, a) => sum + a.todayDebit, 0);
  }, [filteredAccounts]);

  const handleDeactivate = async (acc: BankAccount) => {
    if (
      !window.confirm(
        `Deactivate bank account "${acc.accountName}"? It will be marked inactive.`
      )
    ) {
      return;
    }

    setDeletingId(acc.id);
    try {
      await deactivateAccount(acc.id);
      showSuccess('Bank account deactivated successfully');
    } catch {
      // Error surfaced via interceptor toast
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Bank Accounts"
        subtitle="Manage corporate treasury accounts, operating reserves and banking statements"
      >
        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex rounded-lg border border-slate-200 p-0.5 bg-white">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'cards'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => fetchAccounts()}
            disabled={isLoadingAccounts}
            title="Refresh accounts"
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoadingAccounts ? 'animate-spin' : ''}`}
            />
          </button>

          <button
            onClick={() => {
              setEditingAccount(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bank Account</span>
          </button>
        </div>
      </PageHeader>

      {accountsError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{accountsError}</span>
          </div>
          <button
            onClick={() => fetchAccounts()}
            className="px-3 py-1 bg-white border border-rose-200 rounded-lg font-semibold hover:bg-rose-100 transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Accounts Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Consolidated Liquid Reserves
          </span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-2">
            {formatCurrency(totalBalance)}
          </div>
          <span className="text-[11px] text-blue-600 font-medium mt-1 block">
            Across {filteredAccounts.length} corporate accounts
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Today's Inflow (Credits)
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">
            +{formatCurrency(totalTodayCredit)}
          </div>
          <span className="text-[11px] text-emerald-600/80 font-medium mt-1 block">
            Received today across all accounts
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Today's Outflow (Debits)
          </span>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-2">
            -{formatCurrency(totalTodayDebit)}
          </div>
          <span className="text-[11px] text-rose-600/80 font-medium mt-1 block">
            Paid out today across all accounts
          </span>
        </div>
      </div>

      {/* Content: Loading, Empty, Cards, or Detailed Table */}
      {isLoadingAccounts && filteredAccounts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span>Loading bank accounts...</span>
        </div>
      ) : filteredAccounts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center">
          <Landmark className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No Bank Accounts Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {companies.length === 0
              ? 'Register a company first, then add a bank account.'
              : 'Add a bank account to track balances and record transactions.'}
          </p>
          <button
            onClick={() => {
              setEditingAccount(null);
              setIsModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bank Account</span>
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((account) => (
            <div key={account.id} className="relative group">
              <BankAccountCard
                account={account}
                onViewStatement={(acc) => setStatementAccount(acc)}
              />
              <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-xs rounded-lg p-1 shadow-xs border border-slate-200">
                <button
                  onClick={() => setDetailsAccount(account)}
                  title="Account Details"
                  className="p-1 hover:text-blue-600 rounded transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setEditingAccount(account);
                    setIsModalOpen(true);
                  }}
                  title="Edit Account"
                  className="p-1 hover:text-blue-600 rounded transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeactivate(account)}
                  disabled={deletingId === account.id}
                  title="Deactivate Account"
                  className="p-1 hover:text-rose-600 rounded transition-colors disabled:opacity-50"
                >
                  {deletingId === account.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Account Name</th>
                  <th className="py-3 px-4">Account Ref</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4 text-right">Opening Balance</th>
                  <th className="py-3 px-4 text-right">Current Balance</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((acc) => {
                  const comp = companies.find((c) => c.id === acc.companyId);
                  return (
                    <tr key={acc.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: acc.color || '#2563eb' }}
                        />
                        {acc.accountName}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {acc.accountNumber}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {acc.accountType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {comp?.name || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {formatCurrency(acc.initialBalance, acc.currency)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        {formatCurrency(acc.currentBalance, acc.currency)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setDetailsAccount(acc)}
                            className="p-1 text-slate-600 hover:text-blue-600 transition-colors"
                            title="Account Details"
                          >
                            <Info className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setStatementAccount(acc)}
                            className="p-1 text-slate-600 hover:text-blue-600 transition-colors"
                            title="Statement"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingAccount(acc);
                              setIsModalOpen(true);
                            }}
                            className="p-1 text-slate-600 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeactivate(acc)}
                            disabled={deletingId === acc.id}
                            className="p-1 text-slate-600 hover:text-rose-600 transition-colors disabled:opacity-50"
                            title="Deactivate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {isModalOpen && (
        <BankAccountModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingAccount(null);
          }}
          editingAccount={editingAccount}
        />
      )}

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
          onEdit={() => {
            setEditingAccount(detailsAccount);
            setIsModalOpen(true);
            setDetailsAccount(null);
          }}
        />
      )}
    </div>
  );
};
