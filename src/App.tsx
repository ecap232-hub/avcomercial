import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { POSView } from './components/POSView';
import { ProductsAndPricesView } from './components/ProductsAndPricesView';
import { SellersView } from './components/SellersView';
import { StockManagementView } from './components/StockManagementView';
import { SalesHistoryView } from './components/SalesHistoryView';
import { NotificationToast } from './components/NotificationToast';
import { LoginScreen } from './components/LoginScreen';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, theme, storeInfo, currentSeller } = useStore();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const isAdmin = currentSeller?.role === 'administrador';

  useEffect(() => {
    if (!isAdmin && (activeTab === 'vendedores' || activeTab === 'vendas')) {
      setActiveTab('dashboard');
    }
  }, [isAdmin, activeTab]);

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <NotificationToast />
      </>
    );
  }

  return (
    <div
      className={
        theme === 'dark'
          ? 'min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500 selection:text-white dark'
          : 'min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans selection:bg-red-500 selection:text-white'
      }
    >
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Dynamic Main Views */}
      <main className="flex-1 pb-12">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'pdv' && <POSView />}
        {activeTab === 'produtos' && <ProductsAndPricesView />}
        {activeTab === 'vendedores' && <SellersView />}
        {activeTab === 'estoque' && <StockManagementView />}
        {activeTab === 'vendas' && <SalesHistoryView />}
      </main>

      {/* Global Toast Overlay */}
      <NotificationToast />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <p className="font-bold text-slate-200">
              {storeInfo.name} — NIF: {storeInfo.nif} • Sistema de Gestão Comercial Angola
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Controle de vendas, preços em Kwanza (KZ), TPA Multicaixa e comissão de vendedores.
            </p>
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            Versão 1.0.0 • {storeInfo.city}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainAppContent />
    </StoreProvider>
  );
}
