import React from 'react';
import { BankAccount } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface BankAccountCardProps {
  account: BankAccount;
  onViewStatement: (account: BankAccount) => void;
}

export const BankAccountCard: React.FC<BankAccountCardProps> = ({
  account,
  onViewStatement,
}) => {
  // Initial letter
  const initialLetter = account.bankName.charAt(0).toUpperCase();

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between hover:shadow-sm transition-shadow">
      <div>
        {/* Top Header: Bank Name & Initial Letter Icon on right */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <h4 className="text-xs font-bold text-slate-900 leading-snug">
              {account.bankName}
            </h4>
            <p className="text-[11px] text-slate-400 font-normal mt-0.5">
              {account.accountType}
            </p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
            {initialLetter}
          </div>
        </div>

        {/* Current Balance */}
        <div className="my-2.5">
          <span className="text-[10px] text-slate-400 font-normal block">
            Current Balance
          </span>
          <div className="text-base font-bold text-slate-900 font-sans mt-0.5">
            {formatCurrency(account.currentBalance, account.currency)}
          </div>
        </div>

        {/* Today's Debit & Credit boxes */}
        <div className="grid grid-cols-2 gap-2 my-2.5">
          <div className="p-1.5 px-2 rounded-lg bg-rose-50/80 border border-rose-100/70">
            <span className="text-[9px] text-rose-500 font-medium block">
              Today Debit
            </span>
            <span className="font-bold text-xs text-rose-600 mt-0.5 block">
              {formatCurrency(account.todayDebit, account.currency)}
            </span>
          </div>

          <div className="p-1.5 px-2 rounded-lg bg-emerald-50/80 border border-emerald-100/70">
            <span className="text-[9px] text-emerald-500 font-medium block">
              Today Credit
            </span>
            <span className="font-bold text-xs text-emerald-600 mt-0.5 block">
              {formatCurrency(account.todayCredit, account.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* View Statement Action Button */}
      <button
        onClick={() => onViewStatement(account)}
        className="w-full mt-1.5 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-white hover:bg-blue-50/40 border border-blue-200/80 rounded-lg transition-colors focus:outline-none"
      >
        View Statement
      </button>
    </div>
  );
};
