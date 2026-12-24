import React from 'react';
import { Modal } from '../common/Modal';
import { BankAccount, Company } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Landmark, ShieldCheck, ArrowDownLeft, ArrowUpRight, Copy, Check } from 'lucide-react';

interface AccountDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: BankAccount;
  company?: Company;
  onOpenStatement?: () => void;
  onEdit?: () => void;
}

export const AccountDetailsModal: React.FC<AccountDetailsModalProps> = ({
  isOpen,
  onClose,
  account,
  company,
  onOpenStatement,
  onEdit,
}) => {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${account.bankName} – Account Details`}
      subtitle={`Official banking ledger credentials and settings for ${account.accountName}`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Account Header */}
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base text-white shrink-0 shadow-xs"
            style={{ backgroundColor: account.color || '#2563eb' }}
          >
            <Landmark className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-slate-900 truncate">{account.bankName}</h4>
            <p className="text-xs text-slate-500 truncate">{account.accountName}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                {account.accountType}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {account.currency} Base Ledger
              </span>
            </div>
          </div>
        </div>

        {/* Balance Overview */}
        <div className="p-4 rounded-xl bg-slate-900 text-white shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
            Real-Time Verified Ledger Balance
          </span>
          <div className="text-2xl font-bold font-mono mt-1 text-white">
            {formatCurrency(account.currentBalance, account.currency)}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <ArrowDownLeft className="w-3 h-3 text-emerald-400" /> Today Inflow
              </span>
              <span className="font-mono font-semibold text-emerald-400 mt-0.5 block">
                +{formatCurrency(account.todayCredit, account.currency)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3 text-rose-400" /> Today Outflow
              </span>
              <span className="font-mono font-semibold text-rose-400 mt-0.5 block">
                -{formatCurrency(account.todayDebit, account.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Banking Specifications List */}
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
          <div className="p-3 flex items-center justify-between hover:bg-slate-50">
            <span className="text-slate-500">Corporate Entity</span>
            <span className="font-semibold text-slate-900">{company?.name || 'All Entities'}</span>
          </div>

          <div className="p-3 flex items-center justify-between hover:bg-slate-50">
            <span className="text-slate-500">Account Number</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-slate-900">{account.accountNumber}</span>
              <button
                onClick={() => copyToClipboard(account.accountNumber, 'acc')}
                className="p-1 text-slate-400 hover:text-blue-600 rounded"
                title="Copy Account Number"
              >
                {copiedField === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {account.routingNumber && (
            <div className="p-3 flex items-center justify-between hover:bg-slate-50">
              <span className="text-slate-500">Routing Number (ABA)</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-slate-900">{account.routingNumber}</span>
                <button
                  onClick={() => copyToClipboard(account.routingNumber!, 'routing')}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded"
                  title="Copy Routing Number"
                >
                  {copiedField === 'routing' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {account.swiftCode && (
            <div className="p-3 flex items-center justify-between hover:bg-slate-50">
              <span className="text-slate-500">SWIFT / BIC</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-slate-900">{account.swiftCode}</span>
                <button
                  onClick={() => copyToClipboard(account.swiftCode!, 'swift')}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded"
                  title="Copy SWIFT Code"
                >
                  {copiedField === 'swift' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          <div className="p-3 flex items-center justify-between hover:bg-slate-50">
            <span className="text-slate-500">Opening Balance</span>
            <span className="font-mono font-semibold text-slate-700">
              {formatCurrency(account.initialBalance, account.currency)}
            </span>
          </div>

          <div className="p-3 flex items-center justify-between hover:bg-slate-50">
            <span className="text-slate-500">Registered On</span>
            <span className="font-mono text-slate-600">{formatDate(account.createdAt)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-between gap-3">
          {onOpenStatement && (
            <button
              onClick={() => {
                onClose();
                onOpenStatement();
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors"
            >
              Open Account Statement →
            </button>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit();
                }}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Edit
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
