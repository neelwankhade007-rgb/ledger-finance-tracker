import React, { useState, useMemo, useEffect } from 'react';
import { useLedger } from '../../store/LedgerContext';
import { 
  Search, Trash2, Receipt, Download, 
  MoreHorizontal, X,
  CreditCard, Smartphone, Banknote, Landmark
} from 'lucide-react';
import { format, parseISO, isSameMonth, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import type { Transaction } from '../../types';
import { TransactionFilters } from './TransactionFilters';
import { TransactionSummary } from './TransactionSummary';
import { exportToCSV } from '../../utils/csvExport';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

interface TransactionsListProps {
  currentMonth: Date;
  onEdit: (tx: Transaction) => void;
}

export const TransactionsList: React.FC<TransactionsListProps> = ({ currentMonth, onEdit }) => {
  const { transactions, categories, accounts, bulkDeleteTransactions } = useLedger();
  
  // States
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    dateStart: '',
    dateEnd: '',
    type: 'all' as 'all' | 'income' | 'expense' | 'transfer',
    categories: [] as string[],
    paymentMethods: [] as string[],
    accountId: ''
  });

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Search filter
      const matchesSearch = debouncedSearch === '' || 
        tx.description?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        categories.find(c => c.id === tx.category)?.name.toLowerCase().includes(debouncedSearch.toLowerCase());
      
      if (!matchesSearch) return false;

      // Type filter
      if (filters.type !== 'all' && tx.type !== filters.type) return false;

      // Category filter
      if (filters.categories.length > 0 && !filters.categories.includes(tx.category)) return false;

      // Account filter
      if (filters.accountId && tx.accountId !== filters.accountId) return false;

      // Payment method filter
      if (filters.paymentMethods.length > 0 && !filters.paymentMethods.includes(tx.paymentMethod)) return false;

      // Date range filter
      if (filters.dateStart || filters.dateEnd) {
        const txDate = parseISO(tx.date);
        const start = filters.dateStart ? startOfDay(parseISO(filters.dateStart)) : new Date(0);
        const end = filters.dateEnd ? endOfDay(parseISO(filters.dateEnd)) : new Date(8640000000000000);
        if (!isWithinInterval(txDate, { start, end })) return false;
      } else {
        // If no explicit date range, filter by current global month selector
        if (!isSameMonth(parseISO(tx.date), currentMonth)) return false;
      }

      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, debouncedSearch, filters, currentMonth, categories]);

  // Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? filteredTransactions.map(tx => tx.id) : []);
  };

  const toggleSelect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleDeleteBulk = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} transactions?`)) {
      bulkDeleteTransactions(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleExport = () => {
    exportToCSV(filteredTransactions, categories, accounts);
  };

  const clearFilters = () => {
    setFilters({
      dateStart: '',
      dateEnd: '',
      type: 'all',
      categories: [],
      paymentMethods: [],
      accountId: ''
    });
    setSearchTerm('');
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'cash': return <Banknote className="w-3.5 h-3.5" />;
      case 'card': return <CreditCard className="w-3.5 h-3.5" />;
      case 'upi': return <Smartphone className="w-3.5 h-3.5" />;
      case 'bank_transfer': return <Landmark className="w-3.5 h-3.5" />;
      default: return <Receipt className="w-3.5 h-3.5" />;
    }
  };

  const HighlightText = ({ text, highlight }: { text: string; highlight: string }) => {
    if (!highlight.trim()) return <>{text}</>;
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <mark key={i} className="bg-emerald-500/30 text-emerald-200 rounded-sm px-0.5">{part}</mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white tracking-tight">Transactions</h1>
        
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by description or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-slate-500"
            />
          </div>
          
          <button 
            onClick={handleExport}
            className="p-2.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
            title="Export to CSV"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <TransactionSummary filteredTransactions={filteredTransactions} />

      {/* Advanced Filters */}
      <TransactionFilters 
        filters={filters} 
        setFilters={setFilters} 
        onClear={clearFilters} 
      />

      {/* Transactions Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900/50 text-slate-400 text-[10px] uppercase font-bold tracking-[0.1em]">
              <tr>
                <th className="p-4 w-12 text-center">
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll}
                    checked={selectedIds.length === filteredTransactions.length && filteredTransactions.length > 0}
                    className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                </th>
                <th className="p-4 min-w-[120px]">Date</th>
                <th className="p-4 min-w-[200px]">Category & Description</th>
                <th className="p-4 hidden md:table-cell">Account</th>
                <th className="p-4 hidden lg:table-cell">Method</th>
                <th className="p-4 text-right">Amount</th>
                <th className="p-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx, idx) => {
                  const category = categories.find(c => c.id === tx.category);
                  const account = accounts.find(a => a.id === tx.accountId);
                  const isSelected = selectedIds.includes(tx.id);
                  
                  return (
                    <tr 
                      key={tx.id} 
                      onClick={() => onEdit(tx)}
                      className={twMerge(
                        clsx(
                          "cursor-pointer group transition-all",
                          isSelected ? "bg-emerald-500/5" : idx % 2 === 0 ? "bg-transparent" : "bg-slate-800/10",
                          "hover:bg-slate-800/40"
                        )
                      )}
                    >
                      <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={(e) => toggleSelect(e as any, tx.id)}
                          className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-slate-200 text-sm font-medium">
                            {format(parseISO(tx.date), 'MMM dd, yyyy')}
                          </span>
                          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mt-0.5">
                            {format(parseISO(tx.date), 'EEEE')}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-lg shadow-inner group-hover:scale-110 transition-transform">
                            {category?.emoji || '❔'}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-slate-200 text-sm font-medium">
                              <HighlightText text={category?.name || 'Uncategorized'} highlight={debouncedSearch} />
                            </span>
                            <span className="text-slate-500 text-xs truncate max-w-[150px] md:max-w-[250px]">
                              <HighlightText text={tx.description || 'No description'} highlight={debouncedSearch} />
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: account?.color || '#ccc' }}></div>
                          <span className="text-slate-300 text-sm">{account?.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <div className="flex items-center gap-2 px-2.5 py-1 bg-slate-900/50 border border-slate-700/50 rounded-lg w-fit">
                          <span className="text-slate-400">{getPaymentIcon(tx.paymentMethod)}</span>
                          <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wide">
                            {tx.paymentMethod.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className={twMerge(
                        clsx(
                          "p-4 text-right font-heading font-bold",
                          tx.type === 'income' ? "text-emerald-400" : "text-rose-400"
                        )
                      )}>
                        {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4 text-center">
                        <button className="text-slate-600 group-hover:text-slate-400 transition-colors">
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center border border-slate-700/50">
                        <Receipt className="w-10 h-10 text-slate-600" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-white font-medium">No transactions found</h3>
                        <p className="text-slate-500 text-sm max-w-[250px] mx-auto">
                          Try adjusting your filters or search terms to find what you're looking for.
                        </p>
                      </div>
                      <button 
                        onClick={clearFilters}
                        className="mt-2 text-emerald-400 text-sm font-medium hover:text-emerald-300 transition-colors"
                      >
                        Reset all filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Action FAB */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-slate-900 border border-slate-700 shadow-2xl px-6 py-4 rounded-2xl z-40 animate-in fade-in slide-in-from-bottom-4">
          <span className="text-slate-300 text-sm font-medium">
            <span className="text-emerald-400 font-bold">{selectedIds.length}</span> selected
          </span>
          <div className="w-px h-6 bg-slate-700"></div>
          <button 
            onClick={handleDeleteBulk}
            className="flex items-center gap-2 text-rose-400 hover:text-rose-300 transition-colors text-sm font-bold uppercase tracking-wider"
          >
            <Trash2 className="w-4 h-4" />
            Delete Selected
          </button>
          <button 
            onClick={() => setSelectedIds([])}
            className="text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
