import React, { useState } from 'react';
import {
  User,
  CheckCircle2,
  Globe,
  Sliders,
  ShieldCheck,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/common/PageHeader';
import { getInitials } from '../utils/formatters';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, refreshAll } = useFinanceStore();
  const { user } = useAuth();
  const { showSuccess } = useToast();

  const [activeTab, setActiveTab] = useState<'profile' | 'app' | 'currency'>('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // App Settings Form State
  const [currency, setCurrency] = useState(settings.currency);
  const [dateFormat, setDateFormat] = useState(settings.dateFormat);
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [autoRecon, setAutoRecon] = useState(settings.autoReconciliation);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      currency,
      dateFormat,
      companyName,
      autoReconciliation: autoRecon,
    });
    setSaveSuccess(true);
    showSuccess('Preferences updated successfully');
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <PageHeader
        title="System Settings"
        subtitle="Review authenticated user session, ERP preferences and display formatting"
      />

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Settings updated successfully!
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('profile')}
          className={`py-2.5 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-all ${
            activeTab === 'profile'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          User Profile
        </button>

        <button
          onClick={() => setActiveTab('app')}
          className={`py-2.5 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-all ${
            activeTab === 'app'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          ERP Preferences
        </button>

        <button
          onClick={() => setActiveTab('currency')}
          className={`py-2.5 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-all ${
            activeTab === 'currency'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Currency & Format
        </button>
      </div>

      {/* Tab 1: Authenticated User Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <div className="w-16 h-16 rounded-full bg-blue-600 text-white font-bold text-xl flex items-center justify-center shrink-0">
              {getInitials(user?.name || 'User')}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {user?.name || 'Authenticated User'}
              </h3>
              <p className="text-xs text-blue-600 font-semibold flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Role: {user?.role || 'USER'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{user?.email || '—'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block mb-1">User ID</span>
              <span className="font-mono font-semibold text-slate-800">
                #{user?.id ?? '—'}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block mb-1">Email Address</span>
              <span className="font-semibold text-slate-800">
                {user?.email || '—'}
              </span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                refreshAll().then(() => showSuccess('Synced latest data from backend'));
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
            >
              Sync Backend Data
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: App Preferences */}
      {activeTab === 'app' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ERP Organisation Heading
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRecon}
                onChange={(e) => setAutoRecon(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Automated Bank Feed Reconciliation
                </span>
                <span className="text-[11px] text-slate-500">
                  Automatically match bank feed transactions with ledger line-items
                </span>
              </div>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
            >
              Save Preferences
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Currency & Format */}
      {activeTab === 'currency' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Base Reporting Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
              >
                <option value="INR">INR (₹) - Indian Rupee</option>
                <option value="USD">USD ($) - US Dollar</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
                <option value="CAD">CAD (CA$) - Canadian Dollar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date Display Format
              </label>
              <select
                value={dateFormat}
                onChange={(e) =>
                  setDateFormat(
                    e.target.value as 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY'
                  )
                }
                className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
              >
                <option value="YYYY-MM-DD">YYYY-MM-DD (2026-11-20)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (11/20/2026)</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY (20/11/2026)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
            >
              Save Currency Format
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
