import type { Transaction, Category, Account } from '../types';
import { format, parseISO } from 'date-fns';

export const exportToCSV = (
  transactions: Transaction[], 
  categories: Category[], 
  accounts: Account[]
) => {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Payment Method', 'Account'];
  
  const rows = transactions.map(tx => {
    const category = categories.find(c => c.id === tx.category)?.name || 'Unknown';
    const account = accounts.find(a => a.id === tx.accountId)?.name || 'Unknown';
    
    return [
      format(parseISO(tx.date), 'yyyy-MM-dd'),
      tx.type.charAt(0).toUpperCase() + tx.type.slice(1),
      category,
      tx.description || '',
      tx.amount.toString(),
      tx.paymentMethod.replace('_', ' ').toUpperCase(),
      account
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ledger_transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
