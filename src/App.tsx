import { LedgerProvider } from './store/LedgerContext';
import { Layout } from './components/layout/Layout';
import { ToastProvider } from './components/ui/Toast';

function App() {
  return (
    <ToastProvider>
      <LedgerProvider>
        <Layout />
      </LedgerProvider>
    </ToastProvider>
  );
}

export default App;
