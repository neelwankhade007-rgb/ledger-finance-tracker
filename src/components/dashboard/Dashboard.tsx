import React, { useMemo } from 'react';
import { useLedger } from '../../store/LedgerContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, Receipt } from 'lucide-react';
import { format, subMonths, isSameMonth, parseISO } from 'date-fns';

export const Dashboard: React.FC<{ currentMonth: Date }> = ({ currentMonth }) => {
  const { transactions, accounts, categories } = useLedger();

  // Summary Cards Data
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  
  const currentMonthTx = transactions.filter(tx => isSameMonth(parseISO(tx.date), currentMonth));
  
  const monthlyIncome = currentMonthTx
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const monthlyExpense = currentMonthTx
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const savingsRate = monthlyIncome > 0 
    ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) 
    : 0;

  // Chart 1: Cash Flow (Last 6 Months)
  const cashFlowData = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => {
      const date = subMonths(currentMonth, 5 - i);
      const monthTx = transactions.filter(tx => isSameMonth(parseISO(tx.date), date));
      
      return {
        name: format(date, 'MMM'),
        Income: monthTx.filter(tx => tx.type === 'income').reduce((s, t) => s + t.amount, 0),
        Expense: monthTx.filter(tx => tx.type === 'expense').reduce((s, t) => s + t.amount, 0)
      };
    });
  }, [transactions, currentMonth]);

  // Chart 2: Category Spending Donut
  const categoryData = useMemo(() => {
    const expensesByCategory = currentMonthTx
      .filter(tx => tx.type === 'expense')
      .reduce((acc, tx) => {
        const category = categories.find(c => c.id === tx.category);
        const name = category?.name || 'Other';
        const color = category?.color || '#94A3B8';
        
        if (!acc[name]) {
          acc[name] = { name, value: 0, color };
        }
        acc[name].value += tx.amount;
        return acc;
      }, {} as Record<string, { name: string; value: number; color: string }>);

    return Object.values(expensesByCategory)
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Top 5
  }, [currentMonthTx, categories]);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="p-4 md:p-8 space-y-8 pb-24 md:pb-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all"></div>
          <div>
            <p className="text-slate-400 font-medium text-sm mb-1 flex items-center gap-2">
              <Wallet className="w-4 h-4" /> Total Balance
            </p>
            <h3 className="text-3xl font-heading font-bold text-white tracking-tight">
              ₹{totalBalance.toLocaleString('en-IN')}
            </h3>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
          <div>
            <p className="text-slate-400 font-medium text-sm mb-1 flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" /> Monthly Income
            </p>
            <h3 className="text-2xl font-heading font-bold text-white tracking-tight">
              ₹{monthlyIncome.toLocaleString('en-IN')}
            </h3>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition-all"></div>
          <div>
            <p className="text-slate-400 font-medium text-sm mb-1 flex items-center gap-2">
              <ArrowDownRight className="w-4 h-4 text-rose-400" /> Monthly Expense
            </p>
            <h3 className="text-2xl font-heading font-bold text-white tracking-tight">
              ₹{monthlyExpense.toLocaleString('en-IN')}
            </h3>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
          <div>
            <p className="text-slate-400 font-medium text-sm mb-1 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" /> Savings Rate
            </p>
            <h3 className="text-2xl font-heading font-bold text-white tracking-tight flex items-baseline gap-1">
              {savingsRate}%
            </h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cash Flow Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-heading font-semibold text-white mb-6">Cash Flow (Last 6 Months)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
                <Bar dataKey="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#F43F5E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending Category Donut */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-heading font-semibold text-white mb-6">Top Spending Categories</h3>
          <div className="h-64 w-full flex justify-center items-center">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-500 text-sm text-center">No expenses this month</p>
            )}
          </div>
          <div className="mt-4 space-y-2">
            {categoryData.map(cat => (
              <div key={cat.name} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></div>
                  <span className="text-slate-300">{cat.name}</span>
                </div>
                <span className="font-medium text-white">₹{cat.value.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-heading font-semibold text-white">Recent Transactions</h3>
          <button className="text-emerald-400 text-sm font-medium hover:text-emerald-300 transition-colors">
            View All
          </button>
        </div>
        <div className="space-y-4">
          {recentTransactions.map(tx => {
            const category = categories.find(c => c.id === tx.category);
            return (
              <div key={tx.id} className="flex justify-between items-center p-3 hover:bg-slate-800/50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-700/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl bg-slate-800 border border-slate-700" style={{ boxShadow: `0 0 10px ${category?.color}20` }}>
                    {category?.emoji || <Receipt className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{tx.description || category?.name}</h4>
                    <p className="text-slate-500 text-xs mt-0.5">{format(parseISO(tx.date), 'MMM dd, yyyy')} • {category?.name}</p>
                  </div>
                </div>
                <div className={`font-semibold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
