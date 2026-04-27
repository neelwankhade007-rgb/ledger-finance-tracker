import { Bell, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addMonths, subMonths } from 'date-fns';

interface HeaderProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  title: string;
}

export const Header: React.FC<HeaderProps> = ({ currentMonth, onMonthChange, title }) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-heading font-semibold text-slate-100 hidden md:block">
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </h2>
        {/* Mobile title */}
        <h2 className="text-lg font-heading font-semibold text-emerald-400 md:hidden">
          Ledger
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Functional Month Selector */}
        <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
          <button 
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
            className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="px-3 text-sm font-medium text-slate-200 min-w-[120px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </div>
          <button 
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
            className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        
        <button className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-full transition-colors hidden md:block">
          <Search className="w-5 h-5" />
        </button>
        
        <button className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-slate-900"></span>
        </button>
      </div>
    </header>
  );
};
