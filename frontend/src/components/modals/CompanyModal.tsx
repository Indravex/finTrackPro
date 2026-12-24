import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useToast } from '../../context/ToastContext';
import type { Company } from '../../types';
import type { BackendAccountType } from '../../types/api';
import type { NormalizedApiError } from '../../api/axiosInstance';

const companySchema = z.object({
  companyName: z.string().trim().min(2, 'Company name is required'),
  accountType: z.enum(['SAVING', 'CURRENT', 'OVERDRAFT'] as const),
  contactPerson: z.string().trim().optional(),
  email: z.string().trim().min(1, 'Email is required').email('Please enter valid email'),
});

type CompanyFormData = z.infer<typeof companySchema>;

interface CompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCompany?: Company | null;
}

export const CompanyModal: React.FC<CompanyModalProps> = ({
  isOpen,
  onClose,
  editingCompany,
}) => {
  const { createCompany, updateCompany } = useFinanceStore();
  const { showSuccess } = useToast();
  const isEditing = Boolean(editingCompany);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: '',
      accountType: 'CURRENT',
      contactPerson: '',
      email: '',
    },
  });

  useEffect(() => {
    setServerError(null);
    if (editingCompany) {
      const validType: BackendAccountType =
        editingCompany.accountType === 'SAVING' ||
        editingCompany.accountType === 'OVERDRAFT'
          ? editingCompany.accountType
          : 'CURRENT';
      reset({
        companyName: editingCompany.name,
        accountType: validType,
        contactPerson: editingCompany.contactPerson || '',
        email: editingCompany.email || '',
      });
    } else {
      reset({
        companyName: '',
        accountType: 'CURRENT',
        contactPerson: '',
        email: '',
      });
    }
  }, [editingCompany, reset, isOpen]);

  const onSubmit = async (data: CompanyFormData) => {
    setServerError(null);
    try {
      const payload = {
        companyName: data.companyName.trim(),
        accountType: data.accountType,
        contactPerson: data.contactPerson?.trim() || '',
        email: data.email.trim(),
      };

      if (isEditing && editingCompany) {
        const res = await updateCompany(editingCompany.id, payload);
        showSuccess(res.message || 'Company updated successfully');
      } else {
        const res = await createCompany(payload);
        showSuccess(res.message || 'Company added successfully');
      }
      onClose();
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      setServerError(apiErr.message || 'Failed to save company');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Company Entity' : 'Register New Company'}
      subtitle={
        isEditing
          ? 'Update company name (backend updates companyName & updatedAt only)'
          : 'Create a new corporate entity in FinTrack Pro'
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Sadguru Enterprises"
              {...register('companyName')}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
            />
            {errors.companyName && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.companyName.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Account Type *
            </label>
            <select
              {...register('accountType')}
              disabled={isEditing}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60"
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contact Person
            </label>
            <input
              type="text"
              placeholder="e.g. Rajesh Kulkarni"
              disabled={isEditing}
              {...register('contactPerson')}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 disabled:opacity-60"
            />
            {errors.contactPerson && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.contactPerson.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Finance Contact Email *
            </label>
            <input
              type="email"
              placeholder="finance@company.com"
              disabled={isEditing}
              {...register('email')}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 disabled:opacity-60"
            />
            {errors.email && (
              <p className="text-[11px] text-rose-500 mt-1">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        {isEditing && (
          <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Note: The backend update endpoint only updates Company Name and requires a new unique name.
          </p>
        )}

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
            disabled={isSubmitting}
            className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none flex items-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isEditing ? 'Save Changes' : 'Register Company'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
