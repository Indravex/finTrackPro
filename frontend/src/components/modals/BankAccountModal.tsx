import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useToast } from '../../context/ToastContext';
import type { BankAccount } from '../../types';
import type { BackendAccountType } from '../../types/api';
import type { NormalizedApiError } from '../../api/axiosInstance';

const bankAccountSchema = z.object({
  companyId: z.string().min(1, 'Please select a company'),
  accountName: z.string().trim().min(2, 'Account name is required'),
  accountType: z.enum(['SAVING', 'CURRENT', 'OVERDRAFT'] as const),
  openingBalance: z.coerce
    .number()
    .min(0, 'Opening balance must not be negative'),
});

type BankAccountFormData = z.infer<typeof bankAccountSchema>;

interface BankAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingAccount?: BankAccount | null;
}

export const BankAccountModal: React.FC<BankAccountModalProps> = ({
  isOpen,
  onClose,
  editingAccount,
}) => {
  const { companies, selectedCompanyId, createAccount, updateAccount } =
    useFinanceStore();
  const { showSuccess } = useToast();
  const isEditing = Boolean(editingAccount);
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultCompanyId =
    selectedCompanyId !== 'all'
      ? selectedCompanyId
      : companies[0]?.id || '';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BankAccountFormData>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues: {
      companyId: defaultCompanyId,
      accountName: '',
      accountType: 'CURRENT',
      openingBalance: 0,
    },
  });

  useEffect(() => {
    setServerError(null);
    if (editingAccount) {
      const validType: BackendAccountType =
        editingAccount.accountType === 'SAVING' ||
        editingAccount.accountType === 'OVERDRAFT'
          ? editingAccount.accountType
          : 'CURRENT';
      reset({
        companyId: editingAccount.companyId || defaultCompanyId,
        accountName: editingAccount.accountName,
        accountType: validType,
        openingBalance: editingAccount.initialBalance,
      });
    } else {
      reset({
        companyId: defaultCompanyId,
        accountName: '',
        accountType: 'CURRENT',
        openingBalance: 0,
      });
    }
  }, [editingAccount, reset, defaultCompanyId, isOpen]);

  const onSubmit = async (data: BankAccountFormData) => {
    setServerError(null);
    try {
      const payload = {
        companyId: Number(data.companyId),
        accountName: data.accountName.trim(),
        accountType: data.accountType,
        openingBalance: Number(data.openingBalance),
      };

      if (isEditing && editingAccount) {
        await updateAccount(editingAccount.id, payload);
        showSuccess('Bank account updated successfully');
      } else {
        await createAccount(payload);
        showSuccess('Bank account created successfully');
      }
      onClose();
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      setServerError(apiErr.message || 'Failed to save bank account');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Bank Account' : 'Add Bank Account'}
      subtitle={
        isEditing
          ? 'Update account name, type, company, and opening balance'
          : 'Link a new corporate banking account to your ledger'
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {companies.length === 0 && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
            Please register at least one active company before creating an account.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company Entity *
            </label>
            <select
              {...register('companyId')}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {companies.length === 0 ? (
                <option value="">No companies available</option>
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
              Account Name *
            </label>
            <input
              type="text"
              placeholder="e.g. HDFC Main Current"
              {...register('accountName')}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
            />
            {errors.accountName && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.accountName.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Account Type *
            </label>
            <select
              {...register('accountType')}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="CURRENT">CURRENT</option>
              <option value="SAVING">SAVING</option>
              <option value="OVERDRAFT">OVERDRAFT</option>
            </select>
            {errors.accountType && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.accountType.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Opening Balance (₹ INR) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              {...register('openingBalance')}
              className="w-full p-2 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
            />
            {errors.openingBalance && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.openingBalance.message}
              </p>
            )}
          </div>
        </div>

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
            disabled={isSubmitting || companies.length === 0}
            className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none flex items-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isEditing ? 'Save Account' : 'Add Account'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
