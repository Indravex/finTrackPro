import React from 'react';
import { Modal } from '../common/Modal';
import { Transaction, Company, BankAccount } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Printer, ArrowDownLeft, ArrowUpRight, Receipt, CheckCircle2 } from 'lucide-react';

interface TransactionDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction;
  company?: Company;
  bankAccount?: BankAccount;
  onEdit?: () => void;
}

export const TransactionDetailsModal: React.FC<TransactionDetailsModalProps> = ({
  isOpen,
  onClose,
  transaction,
  company,
  bankAccount,
  onEdit,
}) => {
  const isCredit = transaction.type === 'credit';

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Financial Transaction Voucher"
      subtitle={`Official ledger voucher #${transaction.referenceNo}`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Status Ribbon */}
        <div
          className={`p-4 rounded-xl border flex items-center justify-between ${
            isCredit
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold ${
                isCredit ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {isCredit ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block">
                {isCredit ? 'Credit (Deposit Inflow)' : 'Debit (Expense Outflow)'}
              </span>
              <span className="text-xl font-bold font-mono">
                {isCredit ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </span>
            </div>
          </div>

          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/80 border shadow-xs flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {transaction.status.toUpperCase()}
          </span>
        </div>

        {/* Detailed Voucher Grid */}
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Date & Timestamp</span>
            <span className="font-mono font-medium text-slate-800">
              {formatDate(transaction.date, 'DD MMM YYYY')} {transaction.time && `• ${transaction.time}`}
            </span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Reference / Invoice</span>
            <span className="font-mono font-bold text-slate-900">{transaction.referenceNo}</span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">{isCredit ? 'Received From (Payer)' : 'Paid To (Payee)'}</span>
            <span className="font-semibold text-slate-900 text-right">{transaction.paidToReceivedFrom}</span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Purpose / Narrative</span>
            <span className="text-slate-800 text-right max-w-[200px]">{transaction.purpose}</span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Cost Center / Category</span>
            <span className="font-medium text-slate-800">{transaction.category}</span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Entity</span>
            <span className="font-semibold text-slate-800">
              {company?.name || transaction.companyName || '—'}
            </span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Bank Account</span>
            <span className="font-semibold text-slate-800">
              {bankAccount
                ? `${bankAccount.bankName} (${bankAccount.accountNumber})`
                : transaction.accountName || '—'}
            </span>
          </div>

          <div className="p-3 flex justify-between">
            <span className="text-slate-500">Payment Channel</span>
            <span className="text-slate-800">{transaction.paymentMethod}</span>
          </div>

          {transaction.paymentAmount !== undefined && (
            <div className="p-3 flex justify-between">
              <span className="text-slate-500">Payment Amount</span>
              <span className="font-mono font-semibold text-slate-800">
                {formatCurrency(transaction.paymentAmount)}
              </span>
            </div>
          )}

          {transaction.balanceAfter !== undefined && (
            <div className="p-3 flex justify-between bg-slate-50/50">
              <span className="text-slate-500">Balance Following Transaction</span>
              <span className="font-mono font-bold text-slate-900">
                {formatCurrency(transaction.balanceAfter)}
              </span>
            </div>
          )}
        </div>

        {transaction.notes && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-semibold text-slate-700 block mb-1">Audit Notes:</span>
            <p className="text-slate-600">{transaction.notes}</p>
          </div>
        )}

        {/* Footer actions */}
        <div className="pt-2 flex items-center justify-between gap-2">
          <button
            onClick={handlePrint}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Voucher</span>
          </button>

          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit();
                }}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Edit
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
