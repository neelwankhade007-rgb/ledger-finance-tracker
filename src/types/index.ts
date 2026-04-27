export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  category: string;
  description?: string;
  date: string; // ISO date
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank_transfer';
  accountId: string;
  isRecurring: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  tags?: string[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense' | 'both';
  emoji: string;
  color: string; // hex
  isCustom: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  monthlyLimit: number;
  month: string; // "YYYY-MM"
  rollover: boolean;
}

export interface Account {
  id: string;
  name: string;
  type: 'savings' | 'checking' | 'wallet' | 'credit';
  balance: number;
  currency: string;
  color: string;
}

export interface Settings {
  currency: string;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY';
  firstDayOfWeek: 'monday' | 'sunday';
}
