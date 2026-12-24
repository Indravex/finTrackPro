import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Mail,
  User,
  CheckCircle2,
  Eye,
  AlertCircle,
  RefreshCw,
  Loader2,
  Building2,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { useToast } from '../context/ToastContext';
import { CompanyModal } from '../components/modals/CompanyModal';
import { Modal } from '../components/common/Modal';
import { PageHeader } from '../components/common/PageHeader';
import type { Company } from '../types';
import { formatCurrency, formatDate, getInitials } from '../utils/formatters';

export const CompaniesPage: React.FC = () => {
  const {
    companies,
    bankAccounts,
    transactions,
    selectedCompanyId,
    setSelectedCompanyId,
    isLoadingCompanies,
    companiesError,
    fetchCompanies,
    fetchCompanyById,
    deactivateCompany,
  } = useFinanceStore();
  const { showSuccess } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [viewingCompany, setViewingCompany] = useState<Company | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);

  const handleViewDetails = async (comp: Company) => {
    setIsLoadingDetail(true);
    try {
      const fresh = await fetchCompanyById(comp.id);
      setViewingCompany(fresh);
    } catch {
      // Error surfaced via interceptor toast
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleDeactivate = async (comp: Company) => {
    if (
      !window.confirm(
        `Deactivate company "${comp.name}"? It will be marked inactive and hidden from active companies.`
      )
    ) {
      return;
    }

    setDeactivatingId(comp.id);
    try {
      const res = await deactivateCompany(comp.id);
      showSuccess(res.message || 'Company deactivated successfully');
    } catch {
      // Error surfaced via interceptor toast
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Companies & Entities"
        subtitle="Multi-subsidiary corporate architecture, account classifications and shared financial ledgers"
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchCompanies()}
            disabled={isLoadingCompanies}
            title="Refresh companies"
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoadingCompanies ? 'animate-spin' : ''}`}
            />
          </button>
          <button
            onClick={() => {
              setEditingCompany(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none"
          >
            <Plus className="w-4 h-4" />
            <span>Register Company</span>
          </button>
        </div>
      </PageHeader>

      {companiesError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{companiesError}</span>
          </div>
          <button
            onClick={() => fetchCompanies()}
            className="px-3 py-1 bg-white border border-rose-200 rounded-lg font-semibold hover:bg-rose-100 transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {isLoadingCompanies && companies.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span>Loading active companies...</span>
        </div>
      ) : companies.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No Active Companies</h3>
          <p className="text-xs text-slate-500 mt-1">
            Register your first company entity to begin adding bank accounts and recording transactions.
          </p>
          <button
            onClick={() => {
              setEditingCompany(null);
              setIsModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register Company</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((comp) => {
            const accounts = bankAccounts.filter((a) => a.companyId === comp.id);
            const compTransactions = transactions.filter(
              (t) => t.companyId === comp.id
            );
            const totalAssets = accounts.reduce(
              (sum, a) => sum + a.currentBalance,
              0
            );
            const isSelected = selectedCompanyId === comp.id;

            return (
              <div
                key={comp.id}
                className={`bg-white rounded-xl border p-5 shadow-xs transition-all ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                    : 'border-slate-200/90 hover:shadow-md'
                }`}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {getInitials(comp.name)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {comp.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                          {comp.accountType}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          ID #{comp.id}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {comp.status ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleViewDetails(comp)}
                      disabled={isLoadingDetail}
                      title="View Company Details"
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingCompany(comp);
                        setIsModalOpen(true);
                      }}
                      title="Edit Company"
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeactivate(comp)}
                      disabled={deactivatingId === comp.id}
                      title="Deactivate Company"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {deactivatingId === comp.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Contact info */}
                <div className="mt-4 space-y-1.5 text-xs text-slate-600 border-t border-b border-slate-100 py-3">
                  <div className="flex items-center gap-2 truncate">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {comp.contactPerson || 'No contact person specified'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{comp.email || '—'}</span>
                  </div>
                </div>

                {/* Metrics Strip */}
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                      Accounts
                    </span>
                    <span className="text-sm font-bold text-slate-800 font-mono mt-0.5 block">
                      {accounts.length}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                      Transactions
                    </span>
                    <span className="text-sm font-bold text-slate-800 font-mono mt-0.5 block">
                      {compTransactions.length}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                      Ledger Total
                    </span>
                    <span className="text-sm font-bold text-slate-900 font-mono mt-0.5 block truncate">
                      {formatCurrency(totalAssets, comp.currency)}
                    </span>
                  </div>
                </div>

                {/* Bottom Quick Select Filter */}
                <div className="mt-4 pt-2 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {isSelected ? 'Currently Active in ERP' : 'Ready to focus'}
                  </span>
                  <button
                    onClick={() => setSelectedCompanyId(isSelected ? 'all' : comp.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active Entity</span>
                      </>
                    ) : (
                      <span>Focus This Entity</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <CompanyModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingCompany(null);
          }}
          editingCompany={editingCompany}
        />
      )}

      {/* Company Details Modal (GET /api/companies/{id}) */}
      {viewingCompany && (
        <Modal
          isOpen={Boolean(viewingCompany)}
          onClose={() => setViewingCompany(null)}
          title={viewingCompany.name}
          subtitle={`Company details retrieved for ID #${viewingCompany.id}`}
          maxWidth="md"
        >
          <div className="space-y-3 text-xs">
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-3 flex justify-between">
                <span className="text-slate-500">Company ID</span>
                <span className="font-mono font-semibold text-slate-900">
                  #{viewingCompany.id}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-slate-500">Company Name</span>
                <span className="font-semibold text-slate-900">
                  {viewingCompany.name}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-slate-500">Account Type</span>
                <span className="font-mono font-semibold text-blue-700">
                  {viewingCompany.accountType}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-slate-500">Contact Person</span>
                <span className="text-slate-800">
                  {viewingCompany.contactPerson || '—'}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-slate-500">Email</span>
                <span className="text-slate-800">
                  {viewingCompany.email || '—'}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-slate-500">Status</span>
                <span
                  className={`font-semibold ${
                    viewingCompany.status ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {viewingCompany.status ? 'Active' : 'Inactive'}
                </span>
              </div>
              {viewingCompany.createdAt && (
                <div className="p-3 flex justify-between">
                  <span className="text-slate-500">Created At</span>
                  <span className="font-mono text-slate-700">
                    {formatDate(viewingCompany.createdAt)}
                  </span>
                </div>
              )}
              {viewingCompany.updatedAt && (
                <div className="p-3 flex justify-between">
                  <span className="text-slate-500">Updated At</span>
                  <span className="font-mono text-slate-700">
                    {formatDate(viewingCompany.updatedAt)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewingCompany(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
