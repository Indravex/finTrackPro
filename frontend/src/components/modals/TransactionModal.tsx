import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AlertCircle, ArrowDownLeft, ArrowUpRight, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useToast } from '../../context/ToastContext';
import type { Transaction } from '../../types';
import type { NormalizedApiError } from '../../api/axiosInstance';

const transactionSchema = z.object({
  companyId: z.string().min(1, 'Company ID is required'),
  accountId: z.string().min(1, 'Account ID is required'),
  date: z.string().min(1, 'Date is required'),
  transactionType: z.enum(['CREDIT', 'DEBIT'] as const),
  expenseCategory: z.string().trim().min(1, 'Expense category is required'),
  paidTo: z.string().trim().min(1, 'Paid to / Party is required'),
  amount: z.coerce.number().min(0.01, 'Amount must be greater than zero'),
  paymentAmount: z.coerce.number().min(0, 'Payment amount must not be negative'),
  remarkDescription: z
    .string()
    .max(500, 'Remark description must not exceed 500 characters')
    .optional(),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTx?: Transaction | null;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    companies,
    bankAccounts,
    categories,
    selectedCompanyId,
    createTransaction,
  } = useFinanceStore();
  const { showSuccess } = useToast();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isPaymentAmountCustomized, setIsPaymentAmountCustomized] =
    useState(false);

  const defaultCompId =
    selectedCompanyId !== 'all'
      ? selectedCompanyId
      : companies[0]?.id || '';

  const defaultAccountId =
    bankAccounts.find((a) => a.companyId === defaultCompId)?.id || '';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      companyId: defaultCompId,
      accountId: defaultAccountId,
      date: new Date().toISOString().split('T')[0],
      transactionType: 'DEBIT',
      expenseCategory:
        categories.find((c) => c.type === 'expense')?.name || 'Office Supplies',
      paidTo: '',
      amount: 0,
      paymentAmount: 0,
      remarkDescription: '',
    },
  });

  const selectedType = watch('transactionType');
  const watchedCompanyId = watch('companyId');
  const watchedAccountId = watch('accountId');
  const watchedAmount = watch('amount');

  const availableAccounts = bankAccounts.filter((a) =>
    watchedCompanyId ? a.companyId === watchedCompanyId : true
  );

  const availableCategories = categories.filter((c) =>
    selectedType === 'CREDIT' ? c.type === 'income' : c.type === 'expense'
  );

  useEffect(() => {
    setServerError(null);
    setIsPaymentAmountCustomized(false);
    const compId =
      selectedCompanyId !== 'all'
        ? selectedCompanyId
        : companies[0]?.id || '';
    const firstAcc =
      bankAccounts.find((a) => a.companyId === compId)?.id || '';

    reset({
      companyId: compId,
      accountId: firstAcc,
      date: new Date().toISOString().split('T')[0],
      transactionType: 'DEBIT',
      expenseCategory:
        categories.find((c) => c.type === 'expense')?.name || 'Office Supplies',
      paidTo: '',
      amount: 0,
      paymentAmount: 0,
      remarkDescription: '',
    });
  }, [isOpen, reset, selectedCompanyId, companies, bankAccounts, categories]);

  // Keep accountId valid when companyId changes
  useEffect(() => {
    if (!watchedCompanyId) return;
    const belongsToCompany = availableAccounts.some(
      (a) => a.id === watchedAccountId
    );
    if (!belongsToCompany) {
      setValue('accountId', availableAccounts[0]?.id || '');
    }
  }, [watchedCompanyId, watchedAccountId, availableAccounts, setValue]);

  // Auto-sync paymentAmount with amount unless manually changed
  useEffect(() => {
    if (!isPaymentAmountCustomized) {
      setValue('paymentAmount', Number(watchedAmount) || 0);
    }
  }, [watchedAmount, isPaymentAmountCustomized, setValue]);

  const onSubmit = async (data: TransactionFormData) => {
    setServerError(null);
    const company = companies.find((c) => c.id === data.companyId);
    if (!company) {
      setServerError('Please select a valid company');
      return;
    }

    try {
      const res = await createTransaction({
        transactionType: data.transactionType,
        accountId: Number(data.accountId),
        companyId: Number(data.companyId),
        companyName: company.name,
        paymentAmount: Number(data.paymentAmount),
        date: data.date,
        paidTo: data.paidTo.trim(),
        expenseCategory: data.expenseCategory.trim(),
        amount: Number(data.amount),
        remarkDescription: data.remarkDescription?.trim() || '',
      });
      showSuccess(res.message || 'Transaction created successfully');
      onClose();
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      setServerError(apiErr.message || 'Failed to record transaction');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record New Transaction"
      subtitle="Record credit or debit and update real-time bank ledger balances"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Transaction Type Segmented Toggle */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Transaction Type *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setValue('transactionType', 'CREDIT');
                const firstInc = categories.find((c) => c.type === 'income');
                if (firstInc) setValue('expenseCategory', firstInc.name);
              }}
              className={`py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs transition-all ${
                selectedType === 'CREDIT'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-500/20'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
              <span>Credit (Income / Deposit)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setValue('transactionType', 'DEBIT');
                const firstExp = categories.find((c) => c.type === 'expense');
                if (firstExp) setValue('expenseCategory', firstExp.name);
              }}
              className={`py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs transition-all ${
                selectedType === 'DEBIT'
                  ? 'bg-rose-50 border-rose-500 text-rose-700 ring-2 ring-rose-500/20'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 text-rose-600" />
              <span>Debit (Expense / Payment)</span>
            </button>
          </div>
        </div>

        {/* Company & Bank Account Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company / Entity *
            </label>
            <select
              {...register('companyId')}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {companies.length === 0 ? (
                <option value="">No active companies</option>
              ) : (
                companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
            {errors.companyId && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.companyId.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bank Account *
            </label>
            <select
              {...register('accountId')}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {availableAccounts.length === 0 ? (
                <option value="">No accounts for this company</option>
              ) : (
                availableAccounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.accountName} ({a.accountType})
                  </option>
                ))
              )}
            </select>
            {errors.accountId && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.accountId.message}
              </p>
            )}
          </div>
        </div>

        {/* Amount, Payment Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Amount (₹ INR) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('amount')}
                className="w-full pl-7 pr-3 py-2 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
              />
            </div>
            {errors.amount && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Amount (₹ INR) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('paymentAmount', {
                  onChange: () => setIsPaymentAmountCustomized(true),
                })}
                className="w-full pl-7 pr-3 py-2 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
              />
            </div>
            {errors.paymentAmount && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.paymentAmount.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Transaction Date *
            </label>
            <input
              type="date"
              {...register('date')}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
            />
            {errors.date && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.date.message}
              </p>
            )}
          </div>
        </div>

        {/* Paid To & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {selectedType === 'CREDIT'
                ? 'Received From (Party) *'
                : 'Paid To (Payee / Vendor) *'}
            </label>
            <input
              type="text"
              placeholder={
                selectedType === 'CREDIT'
                  ? 'e.g. Client Invoice #102'
                  : 'e.g. Amazon Web Services'
              }
              {...register('paidTo')}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
            />
            {errors.paidTo && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.paidTo.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category *
            </label>
            <select
              {...register('expenseCategory')}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {availableCategories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
              <option value="General">General</option>
            </select>
            {errors.expenseCategory && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.expenseCategory.message}
              </p>
            )}
          </div>
        </div>

        {/* Remark / Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Remark / Description (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Additional context, invoice reference, or audit note..."
            {...register('remarkDescription')}
            className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 resize-none"
          />
          {errors.remarkDescription && (
            <p className="text-[11px] text-rose-500 mt-1">
              {errors.remarkDescription.message}
            </p>
          )}
        </div>

        {/* Form Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || availableAccounts.length === 0}
            className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none flex items-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Record Transaction</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
