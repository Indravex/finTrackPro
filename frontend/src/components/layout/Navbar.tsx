import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Plus,
  Landmark,
  Building2,
  ArrowLeftRight,
} from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/formatters';

interface NavbarProps {
  onOpenAddTransaction: () => void;
  onOpenAddAccount?: () => void;
  onOpenAddCompany?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAddTransaction,
  onOpenAddAccount,
  onOpenAddCompany,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sidebarCollapsed, clearFinanceData } = useFinanceStore();
  const { user, logout } = useAuth();
  const { showSuccess } = useToast();

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const quickAddRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) {
        setIsQuickAddOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Breadcrumb
  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/' || path === '/dashboard') return 'Dashboard';
    if (path.startsWith('/transactions')) return 'Transactions';
    if (path.startsWith('/bank-accounts')) return 'Bank Accounts';
    if (path.startsWith('/companies')) return 'Companies';
    if (path.startsWith('/reports')) return 'Reports';
    if (path.startsWith('/settings')) return 'Settings';
    return 'Dashboard';
  };

  const currentPage = getBreadcrumb();

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b border-slate-200/80 z-20 transition-all duration-300 flex items-center justify-between px-8 ${
        sidebarCollapsed ? 'left-20' : 'left-60'
      }`}
    >
      {/* Left: Breadcrumbs matching screenshot */}
      <div className="flex items-center text-xs">
        <span className="text-slate-400 font-normal">FinTrack Pro</span>
        <span className="mx-1.5 text-slate-300">/</span>
        <span className="text-slate-900 font-bold">{currentPage}</span>
      </div>

      {/* Right: + Quick Add, Logout, Avatar */}
      <div className="flex items-center gap-3">
        {/* Quick Add Dropdown */}
        <div className="relative" ref={quickAddRef}>
          <button
            onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs transition-colors focus:outline-none"
          >
            <span>+ Quick Add</span>
          </button>

          {isQuickAddOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
              <button
                onClick={() => {
                  setIsQuickAddOpen(false);
                  onOpenAddTransaction();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left font-medium"
              >
                <ArrowLeftRight className="w-4 h-4 text-blue-600" />
                <span>Add Transaction</span>
              </button>
              {onOpenAddAccount && (
                <button
                  onClick={() => {
                    setIsQuickAddOpen(false);
                    onOpenAddAccount();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left font-medium"
                >
                  <Landmark className="w-4 h-4 text-emerald-600" />
                  <span>Add Bank Account</span>
                </button>
              )}
              {onOpenAddCompany && (
                <button
                  onClick={() => {
                    setIsQuickAddOpen(false);
                    onOpenAddCompany();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left font-medium"
                >
                  <Building2 className="w-4 h-4 text-purple-600" />
                  <span>Add Company</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Logout
        </button>

        {/* User Avatar Circle */}
        <div
          onClick={() => navigate('/settings')}
          className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center cursor-pointer select-none"
          title={user ? `${user.name} (${user.email})` : 'User Profile'}
        >
          {getInitials(user?.name || 'User')}
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">Sign out of FinTrack Pro?</h3>
            <p className="text-xs text-slate-600 mb-6">
              You can sign back in anytime to access your FinTrack Pro accounting records.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                disabled={isLoggingOut}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={isLoggingOut}
                onClick={async () => {
                  setIsLoggingOut(true);
                  try {
                    await logout();
                    clearFinanceData();
                    showSuccess('Logged out successfully');
                  } finally {
                    setIsLoggingOut(false);
                    setShowLogoutConfirm(false);
                    navigate('/login', { replace: true });
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-xs"
              >
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
