import React, { useState, useMemo } from 'react';
import {
  Download,
  Printer,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { formatCurrency } from '../utils/formatters';
import { PageHeader } from '../components/common/PageHeader';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

export const ReportsPage: React.FC = () => {
  const {
    transactions,
    categories,
    selectedCompanyId,
  } = useFinanceStore();

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    if (selectedCompanyId === 'all') return transactions;
    return transactions.filter((t) => t.companyId === selectedCompanyId);
  }, [transactions, selectedCompanyId]);

  // Total Income & Expenses
  const totalIncome = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'credit')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const totalExpense = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const netProfit = totalIncome - totalExpense;
  const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0';

  // Category breakdown for Pie Chart
  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    filteredTransactions
      .filter((t) => t.type === 'debit')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });

    const colors = ['#ef4444', '#f97316', '#eab308', '#06b6d4', '#6366f1', '#a855f7', '#ec4899'];
    return Object.entries(map).map(([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length],
    }));
  }, [filteredTransactions]);

  // Monthly Comparison Bar Chart computed from loaded transactions (no mock data)
  const monthlyData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const map = new Map<string, { month: string; Income: number; Expense: number; Net: number }>();

    filteredTransactions.forEach((tx) => {
      const date = new Date(tx.date);
      const key = isNaN(date.getTime())
        ? 'Current'
        : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = isNaN(date.getTime())
        ? 'Current'
        : `${monthNames[date.getMonth()]} ${String(date.getFullYear()).slice(-2)}`;

      const entry = map.get(key) || { month: label, Income: 0, Expense: 0, Net: 0 };
      if (tx.type === 'credit') {
        entry.Income += tx.amount;
      } else {
        entry.Expense += tx.amount;
      }
      entry.Net = entry.Income - entry.Expense;
      map.set(key, entry);
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, val]) => val);
  }, [filteredTransactions]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ['Category', 'Type', 'Amount Recognized'];
    const rows = expenseByCategory.map((c) => [`"${c.name}"`, 'EXPENSE', c.value]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encoded = encodeURI(csv);
    const link = document.createElement('a');
    link.href = encoded;
    link.download = `FinTrack_Financial_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Financial Analytics & ERP Reports"
        subtitle="Consolidated Profit & Loss (P&L), category cost distributions and executive summaries"
      >
        <button
          onClick={handleExportCSV}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
        <button
          onClick={handlePrint}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Report</span>
        </button>
      </PageHeader>

      {/* P&L Executive Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
            Gross Income (Revenue)
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">
            +{formatCurrency(totalIncome)}
          </div>
          <span className="text-[11px] text-emerald-600/80 mt-1 block font-medium">
            100% of recognized top-line
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
            Operating Expenditures
          </span>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-2">
            -{formatCurrency(totalExpense)}
          </div>
          <span className="text-[11px] text-rose-600/80 mt-1 block font-medium">
            Cost of sales & operational burn
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
            Net Profit / EBITDA
          </span>
          <div
            className={`text-2xl font-bold font-mono mt-2 ${
              netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {netProfit >= 0 ? '+' : ''}
            {formatCurrency(netProfit)}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Bottom-line operational profit
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
            Profit Margin
          </span>
          <div className="text-2xl font-bold font-mono text-blue-600 mt-2">
            {profitMargin}%
          </div>
          <span className="text-[11px] text-blue-600/80 mt-1 block font-medium">
            Operating efficiency ratio
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Income vs Expense Bar Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              Monthly Income vs Expense Trend
            </h3>
            <p className="text-xs text-slate-500">
              Comparative trajectory of gross revenue credits vs operational debit debits
            </p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            {monthlyData.length === 0 ? (
              <p className="text-xs text-slate-400">No transaction records found.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(val) => `₹${val / 1000}k`}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, '']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Expenses by Category Donut Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              Expense Distribution by Cost Center
            </h3>
            <p className="text-xs text-slate-500">
              Relative proportion of debits categorized by general ledger category
            </p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            {expenseByCategory.length === 0 ? (
              <p className="text-xs text-slate-400">No expense records found.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {expenseByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Amount']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '10px', maxHeight: '70px', overflowY: 'auto' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Detailed P&L Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Profit & Loss Accounting Schedule</h3>
            <p className="text-xs text-slate-500">
              Line-item breakdown of revenues, operating costs and taxable margins
            </p>
          </div>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
              <th className="py-2.5 px-4">Account Category</th>
              <th className="py-2.5 px-4">Classification</th>
              <th className="py-2.5 px-4 text-center">Volume Entries</th>
              <th className="py-2.5 px-4 text-right">Recognized Total</th>
              <th className="py-2.5 px-4 text-right">% of Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {categories.map((cat) => {
              const catTx = filteredTransactions.filter((t) => t.category === cat.name);
              const total = catTx.reduce((sum, t) => sum + t.amount, 0);
              const pct = totalIncome > 0 ? ((total / totalIncome) * 100).toFixed(1) : '0';

              if (catTx.length === 0) return null;

              return (
                <tr key={cat.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-sans font-medium text-slate-800 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </td>
                  <td className="py-2.5 px-4 font-sans">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        cat.type === 'income'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {cat.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-center text-slate-600 font-sans">
                    {catTx.length}
                  </td>
                  <td
                    className={`py-2.5 px-4 text-right font-bold ${
                      cat.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {cat.type === 'income' ? '+' : '-'}
                    {formatCurrency(total)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600">{pct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
