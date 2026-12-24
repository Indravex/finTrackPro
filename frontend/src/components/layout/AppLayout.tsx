import React, { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useFinanceStore } from '../../store/useFinanceStore';
import { TransactionModal } from '../modals/TransactionModal';
import { BankAccountModal } from '../modals/BankAccountModal';
import { CompanyModal } from '../modals/CompanyModal';

export const AppLayout: React.FC = () => {
  const {
    sidebarCollapsed,
    selectedCompanyId,
    isAddTransactionOpen,
    setAddTransactionOpen,
    refreshAll,
    fetchAccounts,
    fetchDashboard,
  } = useFinanceStore();

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const hasInitialized = useRef(false);

  useEffect(() => {
    hasInitialized.current = true;
    refreshAll().catch(() => {
      // Errors are surfaced via ToastContext and store error states
    });
  }, [refreshAll]);

  useEffect(() => {
    if (!hasInitialized.current) return;
    // Skip duplicate call on very first mount since refreshAll already fetched
    const currentCompanies = useFinanceStore.getState().companies;
    if (currentCompanies.length === 0 && selectedCompanyId === 'all') return;

    Promise.all([
      fetchAccounts(selectedCompanyId),
      fetchDashboard(selectedCompanyId),
    ]).catch(() => {
      // Handled by error interceptor and store error state
    });
  }, [selectedCompanyId, fetchAccounts, fetchDashboard]);

  return (
    <div className="min-h-screen bg-slate-100/60 text-slate-800 flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Wrapper */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'ml-20' : 'ml-60'
        }`}
      >
        {/* Navbar */}
        <Navbar
          onOpenAddTransaction={() => setAddTransactionOpen(true)}
          onOpenAddAccount={() => setIsAccountModalOpen(true)}
          onOpenAddCompany={() => setIsCompanyModalOpen(true)}
        />

        {/* Content Area */}
        <main className="flex-1 mt-16 p-6 lg:p-8 overflow-y-auto bg-[#f8fafc]">
          <Outlet />
        </main>
      </div>

      {/* Global Modals for Quick Add */}
      {isAddTransactionOpen && (
        <TransactionModal
          isOpen={isAddTransactionOpen}
          onClose={() => setAddTransactionOpen(false)}
        />
      )}

      {isAccountModalOpen && (
        <BankAccountModal
          isOpen={isAccountModalOpen}
          onClose={() => setIsAccountModalOpen(false)}
        />
      )}

      {isCompanyModalOpen && (
        <CompanyModal
          isOpen={isCompanyModalOpen}
          onClose={() => setIsCompanyModalOpen(false)}
        />
      )}
    </div>
  );
};
