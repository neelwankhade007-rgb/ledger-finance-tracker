import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Dashboard } from '../dashboard/Dashboard';
import { TransactionsList } from '../transactions/TransactionsList';
import { TransactionModal } from '../transactions/TransactionModal';
import type { Transaction } from '../../types';

export const Layout: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard currentMonth={currentMonth} />;
      case 'transactions':
        return <TransactionsList currentMonth={currentMonth} onEdit={handleEditTransaction} />;
      case 'budgets':
        return <div className="p-6 text-slate-400 font-heading">Budgets (Coming Soon)</div>;
      case 'analytics':
        return <div className="p-6 text-slate-400 font-heading">Analytics (Coming Soon)</div>;
      case 'accounts':
        return <div className="p-6 text-slate-400 font-heading">Accounts (Coming Soon)</div>;
      case 'settings':
        return <div className="p-6 text-slate-400 font-heading">Settings (Coming Soon)</div>;
      default:
        return <Dashboard currentMonth={currentMonth} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#0F172A] overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        onAddTransaction={handleAddTransaction} 
      />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header 
          currentMonth={currentMonth} 
          onMonthChange={setCurrentMonth} 
          title={currentView}
        />
        
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <div className="max-w-7xl mx-auto">
            {renderView()}
          </div>
        </main>
      </div>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }} 
        editingTransaction={editingTransaction}
      /> 
    </div>
  );
};
