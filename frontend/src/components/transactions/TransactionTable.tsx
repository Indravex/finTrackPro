import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Download,
  Receipt,
} from 'lucide-react';
import { Transaction, Company, BankAccount } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { TransactionDetailsModal } from '../modals/TransactionDetailsModal';

interface TransactionTableProps {
  transactions: Transaction[];
  companies: Company[];
  bankAccounts: BankAccount[];
  onEditTransaction?: (tx: Transaction) => void;
  onDeleteTransaction?: (id: string) => void;
  showViewAll?: boolean;
  onViewAll?: () => void;
  defaultPageSize?: number;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  companies,
  bankAccounts,
  onEditTransaction,
  onDeleteTransaction,
  showViewAll = false,
  onViewAll,
  defaultPageSize = 8,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [companyFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [viewingTx, setViewingTx] = useState<Transaction | null>(null);

  // Filter & Search Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Type Filter
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;

      // Company Filter
      if (companyFilter !== 'all' && tx.companyId !== companyFilter) return false;

      // Account Filter
      if (accountFilter !== 'all' && tx.bankAccountId !== accountFilter) return false;

      // Search Filter
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const matchesPayee = tx.paidToReceivedFrom.toLowerCase().includes(query);
        const matchesPurpose = tx.purpose.toLowerCase().includes(query);
        const matchesCategory = tx.category.toLowerCase().includes(query);
        const matchesRef = tx.referenceNo.toLowerCase().includes(query);
        const comp = companies.find((c) => c.id === tx.companyId);
        const matchesCompany = comp?.name.toLowerCase().includes(query);
        const acc = bankAccounts.find((a) => a.id === tx.bankAccountId);
        const matchesAccount = acc?.bankName.toLowerCase().includes(query);

        return (
          matchesPayee ||
          matchesPurpose ||
          matchesCategory ||
          matchesRef ||
          matchesCompany ||
          matchesAccount
        );
      }

      return true;
    });
  }, [transactions, typeFilter, companyFilter, accountFilter, searchTerm, companies, bankAccounts]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Transaction ID',
      'Date',
      'Company',
      'Bank Account',
      'Type',
      'Paid To / Received From',
      'Purpose',
      'Category',
      'Amount',
      'Balance After',
      'Payment Method',
      'Reference No',
      'Status',
    ];

    const rows = filteredTransactions.map((tx) => {
      const comp =
        tx.companyName ||
        companies.find((c) => c.id === tx.companyId)?.name ||
        tx.companyId ||
        '—';
      const acc =
        tx.accountName ||
        bankAccounts.find((a) => a.id === tx.bankAccountId)?.bankName ||
        tx.bankAccountId ||
        '—';
      return [
        `"${tx.id}"`,
        `"${tx.date}"`,
        `"${comp}"`,
        `"${acc}"`,
        `"${tx.type.toUpperCase()}"`,
        `"${tx.paidToReceivedFrom.replace(/"/g, '""')}"`,
        `"${tx.purpose.replace(/"/g, '""')}"`,
        `"${tx.category.replace(/"/g, '""')}"`,
        tx.amount,
        tx.balanceAfter ?? '',
        `"${tx.paymentMethod}"`,
        `"${tx.referenceNo}"`,
        `"${tx.status}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FinTrack_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by payee, purpose, reference, company..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Filter */}
          <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button
              onClick={() => {
                setTypeFilter('all');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                typeFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => {
                setTypeFilter('credit');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                typeFilter === 'credit'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              Credit
            </button>
            <button
              onClick={() => {
                setTypeFilter('debit');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                typeFilter === 'debit'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-rose-700 hover:bg-rose-50'
              }`}
            >
              Debit
            </button>
          </div>

          {/* Account Filter */}
          <select
            value={accountFilter}
            onChange={(e) => {
              setAccountFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Accounts</option>
            {bankAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.bankName} ({a.accountNumber})
              </option>
            ))}
          </select>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            title="Export CSV"
            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium px-2.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {/* View All link */}
          {showViewAll && onViewAll && (
            <button
              onClick={onViewAll}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 ml-1 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
            >
              View All →
            </button>
          )}
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4">DATE</th>
              <th className="py-3 px-4">COMPANY</th>
              <th className="py-3 px-4">ACCOUNT</th>
              <th className="py-3 px-4">PAID TO / RECEIVED FROM</th>
              <th className="py-3 px-4">PURPOSE</th>
              <th className="py-3 px-4 text-center">TYPE</th>
              <th className="py-3 px-4 text-right">AMOUNT</th>
              <th className="py-3 px-4 text-right">BALANCE</th>
              <th className="py-3 px-4 text-center w-12">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedTransactions.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-slate-400 text-xs"
                >
                  No transactions match the selected filters or search terms.
                </td>
              </tr>
            ) : (
              paginatedTransactions.map((tx) => {
                const comp = companies.find((c) => c.id === tx.companyId);
                const acc = bankAccounts.find((a) => a.id === tx.bankAccountId);

                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Date */}
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap font-medium">
                      {formatDate(tx.date, 'DD MMM YYYY')}
                      {tx.time && (
                        <span className="block text-[10px] text-slate-400">
                          {tx.time}
                        </span>
                      )}
                    </td>

                    {/* Company */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-slate-800">
                        {tx.companyName || comp?.name || '—'}
                      </span>
                    </td>

                    {/* Account */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800">
                        {tx.accountName || acc?.bankName || '—'}
                      </div>
                    </td>

                    {/* Payee / Receiver */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 max-w-[200px] truncate">
                        {tx.paidToReceivedFrom}
                      </div>
                    </td>

                    {/* Purpose */}
                    <td className="py-3 px-4 max-w-[220px]">
                      <div className="font-medium text-slate-700 truncate">
                        {tx.purpose}
                      </div>
                    </td>

                    {/* Type Badge (Green Credit, Red Debit) */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {tx.type === 'credit' ? (
                        <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                          Credit
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 px-2.5 py-0.5 rounded-full">
                          Debit
                        </span>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span
                        className={`font-mono font-bold text-xs ${
                          tx.type === 'credit'
                            ? 'text-emerald-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {formatCurrency(tx.amount)}
                      </span>
                    </td>

                    {/* Balance */}
                    <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-semibold text-slate-700">
                      {tx.balanceAfter !== undefined
                        ? formatCurrency(tx.balanceAfter)
                        : '—'}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100">
                        <button
                          onClick={() => setViewingTx(tx)}
                          title="View Voucher"
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </button>
                        {onEditTransaction && (
                          <button
                            onClick={() => onEditTransaction(tx)}
                            title="Edit Transaction"
                            className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDeleteTransaction && (
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete this ${tx.type} of ${formatCurrency(
                                    tx.amount
                                  )}?`
                                )
                              ) {
                                onDeleteTransaction(tx.id);
                              }
                            }}
                            title="Delete Transaction"
                            className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          Showing{' '}
          <span className="font-semibold text-slate-800">
            {filteredTransactions.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
          </span>{' '}
          to{' '}
          <span className="font-semibold text-slate-800">
            {Math.min(currentPage * pageSize, filteredTransactions.length)}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-slate-800">
            {filteredTransactions.length}
          </span>{' '}
          transactions
        </div>

        <div className="flex items-center gap-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none"
          >
            <option value={5}>5 per page</option>
            <option value={8}>8 per page</option>
            <option value={15}>15 per page</option>
            <option value={25}>25 per page</option>
          </select>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-medium">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Transaction Voucher Modal */}
      {viewingTx && (
        <TransactionDetailsModal
          isOpen={Boolean(viewingTx)}
          onClose={() => setViewingTx(null)}
          transaction={viewingTx}
          company={companies.find((c) => c.id === viewingTx.companyId)}
          bankAccount={bankAccounts.find((a) => a.id === viewingTx.bankAccountId)}
          onEdit={onEditTransaction ? () => onEditTransaction(viewingTx) : undefined}
        />
      )}
    </div>
  );
};
