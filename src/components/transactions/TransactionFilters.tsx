import React, { useState } from 'react';
import { useLedger } from '../../store/LedgerContext';
import { Filter, X, Calendar } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

interface FiltersState {
  dateStart: string;
  dateEnd: string;
  type: 'all' | 'income' | 'expense' | 'transfer';
  categories: string[];
  paymentMethods: string[];
  accountId: string;
}

interface TransactionFiltersProps {
  filters: FiltersState;
  setFilters: React.Dispatch<React.SetStateAction<FiltersState>>;
  onClear: () => void;
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({ filters, setFilters, onClear }) => {
  const { categories, accounts } = useLedger();
  const [isOpen, setIsOpen] = useState(false);

  const paymentMethods = [
    { id: 'cash', label: 'Cash' },
    { id: 'card', label: 'Card' },
    { id: 'upi', label: 'UPI' },
    { id: 'bank_transfer', label: 'Bank Transfer' },
  ];

  const toggleCategory = (id: string) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(id) 
        ? prev.categories.filter(c => c !== id) 
        : [...prev.categories, id]
    }));
  };

  const togglePaymentMethod = (id: string) => {
    setFilters(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.includes(id) 
        ? prev.paymentMethods.filter(p => p !== id) 
        : [...prev.paymentMethods, id]
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors"
        >
          <Filter className="w-4 h-4" />
          <span>{isOpen ? 'Hide Filters' : 'Show Filters'}</span>
          {(filters.categories.length > 0 || filters.paymentMethods.length > 0 || filters.accountId || filters.dateStart || filters.dateEnd || filters.type !== 'all') && (
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
          )}
        </button>

        {isOpen && (
          <button 
            onClick={onClear}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-rose-400 transition-colors"
          >
            <X className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className={twMerge(
        clsx(
          "overflow-hidden transition-all duration-300 ease-in-out",
          isOpen ? "max-h-[800px] opacity-100 mb-6" : "max-h-0 opacity-0"
        )
      )}>
        <div className="glass-card p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Date Range */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date Range</label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="date"
                  value={filters.dateStart}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateStart: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <span className="text-slate-600">-</span>
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="date"
                  value={filters.dateEnd}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateEnd: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Type Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Transaction Type</label>
            <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700">
              {['all', 'income', 'expense'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFilters(prev => ({ ...prev, type: t as any }))}
                  className={twMerge(
                    clsx(
                      "flex-1 py-1.5 text-xs font-bold rounded-md capitalize transition-all",
                      filters.type === t ? "bg-slate-800 text-emerald-400 shadow-sm" : "text-slate-500 hover:text-slate-300"
                    )
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Account Select */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Account</label>
            <select
              value={filters.accountId}
              onChange={(e) => setFilters(prev => ({ ...prev, accountId: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Accounts</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>

          {/* Categories Multi-select */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Categories</label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-3 bg-slate-900 rounded-lg border border-slate-700">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={twMerge(
                    clsx(
                      "px-3 py-1 rounded-full text-xs font-medium border transition-all",
                      filters.categories.includes(cat.id)
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400"
                        : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                    )
                  )}
                >
                  {cat.emoji} {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Multi-select */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Methods</label>
            <div className="flex flex-wrap gap-2 p-3 bg-slate-900 rounded-lg border border-slate-700">
              {paymentMethods.map(pm => (
                <button
                  key={pm.id}
                  onClick={() => togglePaymentMethod(pm.id)}
                  className={twMerge(
                    clsx(
                      "px-3 py-1 rounded-full text-xs font-medium border transition-all",
                      filters.paymentMethods.includes(pm.id)
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400"
                        : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                    )
                  )}
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
