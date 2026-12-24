import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Menu,
  Landmark,
  Home,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/formatters';

export const Sidebar: React.FC = () => {
  const {
    sidebarCollapsed,
    toggleSidebar,
    companies,
    selectedCompanyId,
    setSelectedCompanyId,
  } = useFinanceStore();
  const { user } = useAuth();

  const navigate = useNavigate();

  const navigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
    { name: 'Transactions', path: '/transactions', icon: Menu },
    { name: 'Bank Accounts', path: '/bank-accounts', icon: Landmark },
    { name: 'Companies', path: '/companies', icon: Home },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 flex flex-col bg-[#0b1325] border-r border-slate-800/80 text-slate-300 transition-all duration-300 select-none ${
        sidebarCollapsed ? 'w-20' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white shadow-sm shrink-0">
          <Home className="w-4 h-4 text-white" />
        </div>
        {!sidebarCollapsed && (
          <span className="text-base font-bold text-white tracking-tight">
            FinTrack Pro
          </span>
        )}
      </div>

      {/* Company Selector Dropdown */}
      <div className="px-4 pb-3">
        {!sidebarCollapsed ? (
          <div className="relative">
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full bg-[#131d33] border border-slate-700/60 rounded-lg text-xs text-white px-3 py-2 pr-8 appearance-none focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">All Companies</option>
              {companies.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
        ) : (
          <div className="flex justify-center" title="Company Filter">
            <button
              onClick={() => {
                const nextComp =
                  selectedCompanyId === 'all'
                    ? companies[0]?.id || 'all'
                    : 'all';
                setSelectedCompanyId(nextComp);
              }}
              className="w-10 h-10 rounded-lg bg-[#131d33] border border-slate-700/60 flex items-center justify-center text-slate-300 hover:text-white"
            >
              <Home className="w-4 h-4 text-blue-400" />
            </button>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={sidebarCollapsed ? item.name : undefined}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                } ${sidebarCollapsed ? 'justify-center px-0' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span>{item.name}</span>}
                  </div>
                  {!sidebarCollapsed && isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0"></span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Admin User Profile Section */}
      <div className="p-4 border-t border-slate-800/60">
        <div
          onClick={() => navigate('/settings')}
          className={`flex items-center gap-3 p-1 rounded-lg hover:bg-slate-800/40 transition-colors cursor-pointer ${
            sidebarCollapsed ? 'justify-center p-0' : ''
          }`}
          title={sidebarCollapsed ? `${user?.name || 'User'}` : undefined}
        >
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
            {getInitials(user?.name || 'User')}
          </div>

          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {user?.name || 'Authenticated User'}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {user?.email || user?.role || ''}
              </div>
            </div>
          )}
        </div>

        {/* Collapse Button */}
        <button
          onClick={toggleSidebar}
          className={`w-full mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors focus:outline-none ${
            sidebarCollapsed ? 'justify-center' : 'justify-center'
          }`}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <>
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
