import React, { createContext, useContext, useEffect, useCallback } from 'react';
import type { Transaction, Category, Budget, Account, Settings } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { defaultAccounts, defaultCategories, defaultSettings, generateSampleTransactions } from '../data/defaultData';
import { useToast } from '../components/ui/Toast';

interface LedgerContextType {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  accounts: Account[];
  settings: Settings;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, tx: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  bulkDeleteTransactions: (ids: string[]) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (id: string, account: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  resetData: () => void;
}

const LedgerContext = createContext<LedgerContextType | undefined>(undefined);

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [isFirstLoad, setIsFirstLoad] = useLocalStorage<boolean>('ledger_first_load', true);
  
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('ledger_transactions', []);
  const [categories, setCategories] = useLocalStorage<Category[]>('ledger_categories', defaultCategories);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('ledger_budgets', []);
  const [accounts, setAccounts] = useLocalStorage<Account[]>('ledger_accounts', defaultAccounts);
  const [settings, setSettings] = useLocalStorage<Settings>('ledger_settings', defaultSettings);

  useEffect(() => {
    // Migration: Ensure static IDs are present for default categories
    // This helps users transitioning from dynamic ID versions
    setCategories(prev => {
      const hasStaticIds = prev.some(c => c.id.startsWith('cat-'));
      if (!hasStaticIds && prev.length > 0) {
        // If we only have old dynamic IDs, we should probably append or replace
        // For simplicity, we merge static ones if they are missing
        const staticMissing = defaultCategories.filter(dc => !prev.find(p => p.name === dc.name));
        if (staticMissing.length > 0) return [...prev, ...staticMissing];
      }
      return prev;
    });

    if (isFirstLoad) {
      const sampleTx = generateSampleTransactions(defaultAccounts, defaultCategories);
      setTransactions(sampleTx);
      setIsFirstLoad(false);
    }
  }, [isFirstLoad, setIsFirstLoad, setTransactions, setCategories]);

  const updateAccountBalance = useCallback((accountId: string, amount: number, type: 'income' | 'expense' | 'transfer') => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === accountId) {
        let newBalance = acc.balance;
        if (type === 'income') newBalance += amount;
        else if (type === 'expense') newBalance -= amount;
        return { ...acc, balance: newBalance };
      }
      return acc;
    }));
  }, [setAccounts]);

  // Transaction Actions
  const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [newTx, ...prev]);
    updateAccountBalance(tx.accountId, tx.amount, tx.type);
    showToast('Transaction added successfully');
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions(prev => {
      const oldTx = prev.find(t => t.id === id);
      if (!oldTx) return prev;

      // Revert old balance
      updateAccountBalance(oldTx.accountId, oldTx.amount, oldTx.type === 'income' ? 'expense' : 'income');
      
      // Apply new balance
      const newTx = { ...oldTx, ...updates };
      updateAccountBalance(newTx.accountId, newTx.amount, newTx.type);
      
      return prev.map(t => t.id === id ? newTx : t);
    });
    showToast('Transaction updated');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => {
      const tx = prev.find(t => t.id === id);
      if (tx) {
        updateAccountBalance(tx.accountId, tx.amount, tx.type === 'income' ? 'expense' : 'income');
      }
      return prev.filter(t => t.id !== id);
    });
    showToast('Transaction deleted');
  };

  const bulkDeleteTransactions = (ids: string[]) => {
    setTransactions(prev => {
      ids.forEach(id => {
        const tx = prev.find(t => t.id === id);
        if (tx) {
          updateAccountBalance(tx.accountId, tx.amount, tx.type === 'income' ? 'expense' : 'income');
        }
      });
      return prev.filter(t => !ids.includes(t.id));
    });
    showToast(`${ids.length} transactions deleted`);
  };

  // Category Actions
  const addCategory = (category: Omit<Category, 'id'>) => {
    setCategories(prev => [...prev, { ...category, id: crypto.randomUUID() }]);
    showToast('Category created');
  };
  const updateCategory = (id: string, category: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...category } : c));
    showToast('Category updated');
  };
  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    showToast('Category deleted');
  };

  // Budget Actions
  const addBudget = (budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => [...prev, { ...budget, id: crypto.randomUUID() }]);
    showToast('Budget set');
  };
  const updateBudget = (id: string, budget: Partial<Budget>) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...budget } : b));
    showToast('Budget updated');
  };
  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
    showToast('Budget removed');
  };

  // Account Actions
  const addAccount = (account: Omit<Account, 'id'>) => {
    setAccounts(prev => [...prev, { ...account, id: crypto.randomUUID() }]);
    showToast('Account added');
  };
  const updateAccount = (id: string, account: Partial<Account>) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, ...account } : a));
    showToast('Account updated');
  };
  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
    showToast('Account removed');
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    showToast('Settings saved');
  };

  const resetData = () => {
    if (window.confirm("Are you sure you want to completely reset all data?")) {
      setTransactions([]);
      setCategories(defaultCategories);
      setBudgets([]);
      setAccounts(defaultAccounts);
      setIsFirstLoad(true);
      showToast('All data has been reset', 'info');
    }
  };

  const value = {
    transactions, categories, budgets, accounts, settings,
    addTransaction, updateTransaction, deleteTransaction, bulkDeleteTransactions,
    addCategory, updateCategory, deleteCategory,
    addBudget, updateBudget, deleteBudget,
    addAccount, updateAccount, deleteAccount,
    updateSettings, resetData
  };

  return <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>;
};

export const useLedger = () => {
  const context = useContext(LedgerContext);
  if (context === undefined) {
    throw new Error('useLedger must be used within a LedgerProvider');
  }
  return context;
};
