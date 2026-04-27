import React from 'react';
import { LayoutDashboard, Receipt, PieChart, WalletCards, Settings, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SidebarProps {
  currentView: string;
  onChangeView: (view: string) => void;
  onAddTransaction: () => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: Receipt },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'analytics', label: 'Analytics', icon: PieChart },
  { id: 'accounts', label: 'Accounts', icon: WalletCards },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, onAddTransaction }) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen bg-slate-900 border-r border-slate-800 sticky top-0">
        <div className="p-6">
          <h1 className="text-2xl font-heading font-bold text-emerald-400 tracking-tight flex items-center gap-2">
            <WalletCards className="w-8 h-8" />
            Ledger
          </h1>
        </div>
        
        <div className="px-4 pb-6">
          <button 
            onClick={onAddTransaction}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-5 h-5" />
            New Transaction
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={twMerge(
                  clsx(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors",
                    isActive 
                      ? "bg-slate-800 text-emerald-400 font-medium" 
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                  )
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 flex justify-around p-2 z-50 safe-area-bottom">
        {navItems.filter(item => ['dashboard', 'transactions', 'analytics', 'settings'].includes(item.id)).map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={twMerge(
                clsx(
                  "flex flex-col items-center p-2 rounded-lg transition-colors",
                  isActive ? "text-emerald-400" : "text-slate-400"
                )
              )}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
      
      {/* Mobile FAB */}
      <button 
        onClick={onAddTransaction}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 z-50"
      >
        <Plus className="w-6 h-6" />
      </button>
    </>
  );
};
