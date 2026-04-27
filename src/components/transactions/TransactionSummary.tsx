import React from 'react';
import type { Transaction } from '../../types';
import { TrendingUp, TrendingDown, Wallet, Hash } from 'lucide-react';

interface TransactionSummaryProps {
  filteredTransactions: Transaction[];
}

export const TransactionSummary: React.FC<TransactionSummaryProps> = ({ filteredTransactions }) => {
  const income = filteredTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const expense = filteredTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const net = income - expense;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="glass-card p-4 flex items-center gap-4">
        <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
          <Hash className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Results</p>
          <p className="text-xl font-heading font-bold text-white">{filteredTransactions.length}</p>
        </div>
      </div>

      <div className="glass-card p-4 flex items-center gap-4">
        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Income</p>
          <p className="text-xl font-heading font-bold text-emerald-400">₹{income.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="glass-card p-4 flex items-center gap-4">
        <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
          <TrendingDown className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Expense</p>
          <p className="text-xl font-heading font-bold text-rose-400">₹{expense.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="glass-card p-4 flex items-center gap-4">
        <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Net</p>
          <p className={`text-xl font-heading font-bold ${net >= 0 ? 'text-sky-400' : 'text-rose-400'}`}>
            ₹{net.toLocaleString('en-IN')}
          </p>
        </div>
      </div>
    </div>
  );
};
