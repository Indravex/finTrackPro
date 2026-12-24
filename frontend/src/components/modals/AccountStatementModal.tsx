import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { BankAccount, Transaction, Company } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Download, Printer, Landmark } from 'lucide-react';

interface AccountStatementModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: BankAccount;
  transactions: Transaction[];
  companies: Company[];
}

export const AccountStatementModal: React.FC<AccountStatementModalProps> = ({
  isOpen,
  onClose,
  account,
  transactions,
  companies,
}) => {

  const comp = companies.find((c) => c.id === account.companyId);

  // Filter transactions for this bank account
  const accountTransactions = transactions
    .filter((tx) => tx.bankAccountId === account.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalCredits = accountTransactions
    .filter((t) => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalDebits = accountTransactions
    .filter((t) => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Reference', 'Payee / Payer', 'Purpose', 'Type', 'Amount', 'Balance'];
    const rows = accountTransactions.map((tx) => [
      `"${tx.date}"`,
      `"${tx.referenceNo}"`,
      `"${tx.paidToReceivedFrom.replace(/"/g, '""')}"`,
      `"${tx.purpose.replace(/"/g, '""')}"`,
      `"${tx.type.toUpperCase()}"`,
      tx.amount,
      tx.balanceAfter ?? '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encoded = encodeURI(csvContent);
    const link = document.createElement('a');
    link.href = encoded;
    link.download = `${account.bankName}_Statement_${account.accountNumber.replace(/\s+/g, '_')}.csv`;
    link.click();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${account.bankName} – Account Statement`}
      subtitle={`Official banking ledger statement for account ${account.accountNumber} (${account.accountType})`}
      maxWidth="3xl"
    >
      <div className="space-y-5">
        {/* Statement Header Card */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center shrink-0">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">{account.bankName}</h4>
              <p className="text-xs text-slate-500">
                {account.accountName} • <span className="font-mono">{account.accountNumber}</span>
              </p>
              <p className="text-[11px] text-blue-600 font-medium">
                Entity: {comp?.name || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Statement Metrics */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              Total Deposits (In)
            </span>
            <span className="text-sm font-bold font-mono text-emerald-600 mt-1 block">
              +{formatCurrency(totalCredits, account.currency)}
            </span>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              Total Payments (Out)
            </span>
            <span className="text-sm font-bold font-mono text-rose-600 mt-1 block">
              -{formatCurrency(totalDebits, account.currency)}
            </span>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              Closing Balance
            </span>
            <span className="text-sm font-bold font-mono text-slate-900 mt-1 block">
              {formatCurrency(account.currentBalance, account.currency)}
            </span>
          </div>
        </div>

        {/* Account Activity Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-between">
            <span>Transaction Activity History</span>
            <span className="text-[11px] text-slate-500 font-normal">
              {accountTransactions.length} records
            </span>
          </div>
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50/70 border-b border-slate-200 text-slate-500 text-[10px] uppercase font-semibold">
                <tr>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Ref</th>
                  <th className="py-2 px-3">Counterparty & Purpose</th>
                  <th className="py-2 px-3 text-center">Type</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accountTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No transactions recorded for this account.
                    </td>
                  </tr>
                ) : (
                  accountTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 font-mono">
                        {formatDate(tx.date, 'DD MMM YYYY')}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">
                        {tx.referenceNo}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-800">{tx.paidToReceivedFrom}</div>
                        <div className="text-[11px] text-slate-400">{tx.purpose}</div>
                      </td>
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            tx.type === 'credit'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {tx.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                        <span
                          className={tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}
                        >
                          {tx.type === 'credit' ? '+' : '-'}
                          {formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                        {tx.balanceAfter !== undefined
                          ? formatCurrency(tx.balanceAfter)
                          : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Close Statement
          </button>
        </div>
      </div>
    </Modal>
  );
};
