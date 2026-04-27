import type { Category, Account, Settings, Transaction } from '../types';
import { subDays, formatISO } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

export const defaultSettings: Settings = {
  currency: '₹',
  dateFormat: 'DD/MM/YYYY',
  firstDayOfWeek: 'monday',
};

// Static IDs to prevent mismatch on reload
export const defaultAccounts: Account[] = [
  { id: 'acc-checking', name: 'Checking Account', type: 'checking', balance: 55000, currency: '₹', color: '#10B981' },
  { id: 'acc-savings', name: 'Savings Account', type: 'savings', balance: 120000, currency: '₹', color: '#38BDF8' },
  { id: 'acc-credit', name: 'Credit Card', type: 'credit', balance: -15000, currency: '₹', color: '#F43F5E' },
  { id: 'acc-wallet', name: 'Wallet', type: 'wallet', balance: 2500, currency: '₹', color: '#F59E0B' },
];

export const defaultCategories: Category[] = [
  { id: 'cat-food', name: 'Food & Dining', type: 'expense', emoji: '🍔', color: '#F43F5E', isCustom: false },
  { id: 'cat-transport', name: 'Transport', type: 'expense', emoji: '🚗', color: '#F59E0B', isCustom: false },
  { id: 'cat-housing', name: 'Housing', type: 'expense', emoji: '🏠', color: '#8B5CF6', isCustom: false },
  { id: 'cat-utilities', name: 'Utilities', type: 'expense', emoji: '💡', color: '#06B6D4', isCustom: false },
  { id: 'cat-healthcare', name: 'Healthcare', type: 'expense', emoji: '💊', color: '#10B981', isCustom: false },
  { id: 'cat-entertainment', name: 'Entertainment', type: 'expense', emoji: '🎬', color: '#EC4899', isCustom: false },
  { id: 'cat-shopping', name: 'Shopping', type: 'expense', emoji: '🛍️', color: '#D946EF', isCustom: false },
  { id: 'cat-education', name: 'Education', type: 'expense', emoji: '📚', color: '#3B82F6', isCustom: false },
  { id: 'cat-salary', name: 'Salary', type: 'income', emoji: '💰', color: '#10B981', isCustom: false },
  { id: 'cat-freelance', name: 'Freelance', type: 'income', emoji: '💻', color: '#38BDF8', isCustom: false },
  { id: 'cat-investment', name: 'Investment', type: 'both', emoji: '📈', color: '#6366F1', isCustom: false },
  { id: 'cat-other-income', name: 'Other Income', type: 'income', emoji: '💵', color: '#14B8A6', isCustom: false },
  { id: 'cat-other-expense', name: 'Other Expense', type: 'expense', emoji: '💸', color: '#9CA3AF', isCustom: false },
];

export const generateSampleTransactions = (accounts: Account[], categories: Category[]): Transaction[] => {
  const transactions: Transaction[] = [];
  const incomeCategories = categories.filter(c => c.type === 'income' || c.type === 'both');
  const expenseCategories = categories.filter(c => c.type === 'expense' || c.type === 'both');
  const primaryAccount = accounts.find(a => a.type === 'checking') || accounts[0];

  // Generate 40 random transactions over the last 90 days
  for (let i = 0; i < 40; i++) {
    const isIncome = Math.random() > 0.7; // 30% income, 70% expense
    const category = isIncome 
      ? incomeCategories[Math.floor(Math.random() * incomeCategories.length)]
      : expenseCategories[Math.floor(Math.random() * expenseCategories.length)];
      
    const amount = isIncome 
      ? Math.floor(Math.random() * 50000) + 5000 
      : Math.floor(Math.random() * 5000) + 100;

    const daysAgo = Math.floor(Math.random() * 90);
    const date = formatISO(subDays(new Date(), daysAgo));

    transactions.push({
      id: uuidv4(),
      type: isIncome ? 'income' : 'expense',
      amount,
      category: category.id,
      description: `Sample ${isIncome ? 'Income' : 'Expense'}`,
      date,
      paymentMethod: isIncome ? 'bank_transfer' : ['cash', 'card', 'upi'][Math.floor(Math.random() * 3)] as any,
      accountId: primaryAccount.id,
      isRecurring: false,
      createdAt: date,
    });
  }

  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
