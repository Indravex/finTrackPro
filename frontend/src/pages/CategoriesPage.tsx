import React, { useState, useMemo } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Category } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Modal } from '../components/common/Modal';
import { PageHeader } from '../components/common/PageHeader';

export const CategoriesPage: React.FC = () => {
  const {
    categories,
    transactions,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useFinanceStore();

  const [activeTab, setActiveTab] = useState<'all' | 'income' | 'expense'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formColor, setFormColor] = useState('#2563eb');
  const [formDesc, setFormDesc] = useState('');
  const [formBudget, setFormBudget] = useState<number>(50000);

  const filteredCategories = useMemo(() => {
    if (activeTab === 'all') return categories;
    return categories.filter((c) => c.type === activeTab);
  }, [categories, activeTab]);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormName('');
    setFormType('expense');
    setFormColor('#ef4444');
    setFormDesc('');
    setFormBudget(50000);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormType(cat.type);
    setFormColor(cat.color || '#2563eb');
    setFormDesc(cat.description);
    setFormBudget(cat.budget || 50000);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: formName,
        type: formType,
        color: formColor,
        description: formDesc,
        budget: formBudget,
      });
    } else {
      addCategory({
        name: formName,
        type: formType,
        icon: formType === 'income' ? 'TrendingUp' : 'Receipt',
        color: formColor,
        description: formDesc,
        budget: formBudget,
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Categories & Budget Management"
        subtitle="General ledger classification tags, cost centers and budgetary expense caps"
      >
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm shadow-blue-500/20 transition-all focus:outline-none"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </PageHeader>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all ${
            activeTab === 'all'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          All Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab('income')}
          className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all ${
            activeTab === 'income'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Income Categories ({categories.filter((c) => c.type === 'income').length})
        </button>
        <button
          onClick={() => setActiveTab('expense')}
          className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all ${
            activeTab === 'expense'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Expense Categories ({categories.filter((c) => c.type === 'expense').length})
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCategories.map((cat) => {
          // Calculate total transactions & volume for this category
          const catTransactions = transactions.filter((t) => t.category === cat.name);
          const totalSpentOrEarned = catTransactions.reduce((sum, t) => sum + t.amount, 0);
          const budget = cat.budget || 50000;
          const percentUsed = Math.min(100, Math.round((totalSpentOrEarned / budget) * 100));

          return (
            <div
              key={cat.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      cat.type === 'income'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {cat.type.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {cat.description || 'Corporate financial accounting cost center category'}
                </p>

                {/* Budget Progress Bar (for Expenses) */}
                {cat.type === 'expense' && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex justify-between text-[11px] font-medium text-slate-600 mb-1">
                      <span>Spent: {formatCurrency(totalSpentOrEarned)}</span>
                      <span>Budget: {formatCurrency(budget)}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          percentUsed > 85 ? 'bg-rose-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${percentUsed}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block text-right font-mono">
                      {percentUsed}% of budget consumed
                    </span>
                  </div>
                )}

                {/* For Income */}
                {cat.type === 'income' && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex justify-between text-[11px] font-medium text-slate-600">
                      <span>Total Revenue Recognized:</span>
                      <span className="font-bold font-mono text-emerald-600">
                        {formatCurrency(totalSpentOrEarned)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">{catTransactions.length} entries</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete category ${cat.name}?`)) {
                        deleteCategory(cat.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingCategory ? 'Edit Category' : 'Create Category'}
          subtitle="Configure ERP account category, classification and budgetary thresholds"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Cloud Infrastructure"
                className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Type *
                </label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as any)}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="expense">Expense (Debit)</option>
                  <option value="income">Income (Credit)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Badge Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    className="w-9 h-8 p-0.5 rounded cursor-pointer border border-slate-200"
                  />
                  <span className="text-xs font-mono text-slate-600">{formColor}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Budget Allocation (₹ INR)
              </label>
              <input
                type="number"
                value={formBudget}
                onChange={(e) => setFormBudget(Number(e.target.value))}
                className="w-full p-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description & Purpose
              </label>
              <textarea
                rows={2}
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Details of expense or revenue types included..."
                className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
              >
                {editingCategory ? 'Update Category' : 'Create Category'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
