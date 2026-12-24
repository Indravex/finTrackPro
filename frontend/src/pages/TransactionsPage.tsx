import React, { useState, useMemo } from 'react';
import {
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Layers,
  TrendingUp,
  Info,
  RefreshCw,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { PageHeader } from '../components/common/PageHeader';
import { formatCurrency } from '../utils/formatters';

export const TransactionsPage: React.FC = () => {
  const {
    transactions,
    companies,
    bankAccounts,
    selectedCompanyId,
    isLoadingDashboard,
    fetchDashboard,
    setAddTransactionOpen,
  } = useFinanceStore();

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Filter transactions by selected company and date range
  const filteredTransactions = useMemo(() => {
    const selectedAccountNames = new Set(
      bankAccounts
        .filter((a) => selectedCompanyId === 'all' || a.companyId === selectedCompanyId)
        .map((a) => a.accountName.toLowerCase())
    );

    return transactions.filter((tx) => {
      if (selectedCompanyId !== 'all') {
        const matchesCompany = tx.companyId === selectedCompanyId;
        const matchesAccount =
          tx.accountName && selectedAccountNames.has(tx.accountName.toLowerCase());
        if (!matchesCompany && !matchesAccount) {
          return false;
        }
      }
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo && tx.date > dateTo) return false;
      return true;
    });
  }, [transactions, bankAccounts, selectedCompanyId, dateFrom, dateTo]);

  // Statistics
  const totalVolumeIn = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'credit')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const totalVolumeOut = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const netCashFlow = totalVolumeIn - totalVolumeOut;

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Transactions"
        subtitle="Audit, reconcile and record multi-entity corporate debit and credit journals"
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchDashboard()}
            disabled={isLoadingDashboard}
            title="Refresh recent transactions"
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoadingDashboard ? 'animate-spin' : ''}`}
            />
          </button>
          <button
            onClick={() => setAddTransactionOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none"
          >
            <Plus className="w-4 h-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      </PageHeader>

      {/* Backend API Scope Notice */}
      <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <span>
          Showing recent transactions from the backend dashboard feed (up to 10 latest records) plus transactions created in this session. Full transaction listing, edit, and delete endpoints are not currently exposed by the backend.
        </span>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Total Records</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-2">
            {filteredTransactions.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Filtered transactions</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Total Credit (In)</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">
            +{formatCurrency(totalVolumeIn)}
          </div>
          <div className="text-[11px] text-emerald-600/80 mt-1">Cash Inflow Receipts</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Total Debit (Out)</span>
            <ArrowUpRight className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-2">
            -{formatCurrency(totalVolumeOut)}
          </div>
          <div className="text-[11px] text-rose-600/80 mt-1">Cash Outflow Payments</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Net Flow</span>
            <TrendingUp className="w-4 h-4 text-slate-600" />
          </div>
          <div
            className={`text-2xl font-bold font-mono mt-2 ${
              netCashFlow >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {netCashFlow >= 0 ? '+' : ''}
            {formatCurrency(netCashFlow)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Net Period Delta</div>
        </div>
      </div>

      {/* Date Range Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400" /> Filter by Date Range:
          </span>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="p-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="p-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {(dateFrom || dateTo) && (
            <button
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 underline ml-2"
            >
              Reset Dates
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-800">{filteredTransactions.length}</span> entries
        </div>
      </div>

      {/* Main Transactions Table */}
      <TransactionTable
        transactions={filteredTransactions}
        companies={companies}
        bankAccounts={bankAccounts}
        defaultPageSize={10}
      />
    </div>
  );
};
