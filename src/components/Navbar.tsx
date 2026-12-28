import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  AlertTriangle,
  Store,
  UserCheck,
  Shield,
  KeyRound,
  RotateCcw,
  LogOut,
  UserCog,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import { PinLoginModal } from './PinLoginModal';
import { EditProfileModal } from './EditProfileModal';
import { StoreSettingsModal } from './StoreSettingsModal';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { storeInfo, currentSeller, lowStockProducts, resetDataToDefaults, logout, theme, toggleTheme } = useStore();
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const isAdmin = currentSeller?.role === 'administrador';

  return (
    <>
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-xl">
        {/* Top Utility Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo & Nome da Loja */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-lg ring-2 ring-red-500/30">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-extrabold text-lg text-white leading-tight flex items-center gap-2">
                  {storeInfo.name}
                  <span className="text-[10px] bg-red-600/30 border border-red-500/50 text-red-300 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Angola
                  </span>
                </h1>
                <p className="text-xs text-slate-400 font-mono">
                  NIF: {storeInfo.nif} • {storeInfo.city}
                </p>
              </div>
            </div>

            {/* Informações da Sessão do Vendedor e Alertas */}
            <div className="flex items-center gap-3">
              {/* Alerta de Estoque Baixo */}
              {lowStockProducts.length > 0 && (
                <button
                  onClick={() => setActiveTab('estoque')}
                  className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-semibold hover:bg-amber-500/30 transition-all animate-pulse"
                  title="Produtos em ruptura de estoque"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>{lowStockProducts.length} em Alerta de Estoque</span>
                </button>
              )}

              {/* Badges do Operador Logado */}
              <div className="flex items-center gap-2 bg-slate-800 border border-slate-700/80 p-1.5 px-3 rounded-xl">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-inner ${
                    isAdmin ? 'bg-red-600' : 'bg-blue-600'
                  }`}
                >
                  {isAdmin ? <Shield className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    {currentSeller?.name || 'Sem Usuário'}
                  </div>
                  <div className="text-[10px] text-slate-400 capitalize">
                    {currentSeller?.role || 'Visitante'}
                  </div>
                </div>

                {/* Botão de Alterar Dados da Empresa / NIF (Apenas Admin) */}
                {isAdmin && (
                  <button
                    onClick={() => setIsSettingsModalOpen(true)}
                    className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                    title="Configurações da Empresa, Nome do Sistema e NIF"
                  >
                    <Settings className="w-4 h-4 text-emerald-400" />
                    <span className="hidden xl:inline">Empresa / NIF</span>
                  </button>
                )}

                <button
                  onClick={() => setIsProfileModalOpen(true)}
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                  title={isAdmin ? "Alterar Meus Dados (Nome, B.I., Telefone, PIN)" : "Alterar Meus Dados (Nome, B.I., Telefone)"}
                >
                  <UserCog className="w-4 h-4 text-red-400" />
                  <span className="hidden md:inline">Meus Dados</span>
                </button>

                <button
                  onClick={() => setIsPinModalOpen(true)}
                  className="ml-0.5 p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                  title="Mudar de Utilizador / Selecionar Vendedor"
                >
                  <KeyRound className="w-4 h-4 text-amber-400" />
                </button>

                <button
                  onClick={logout}
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Encerrar Sessão / Bloquear Caixa"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              {/* Botão de Trocar Tema (Preto / Branco) */}
              <button
                onClick={toggleTheme}
                className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                title={`Alternar para tema ${theme === 'light' ? 'Escuro (Preto)' : 'Claro (Branco)'}`}
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-4 h-4 text-indigo-400" />
                    <span className="hidden sm:inline">Tema: Branco</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">Tema: Preto</span>
                  </>
                )}
              </button>

              {/* Botão de Reset Demo (apenas Admin) */}
              {isAdmin && (
                <button
                  onClick={() => setShowResetModal(true)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl text-xs transition-colors hidden lg:flex items-center gap-1"
                  title="Restaurar dados de teste"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-950/80 border-t border-slate-800 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-2 no-scrollbar">
            {/* 0. Dashboard / Painel Gráfico */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'dashboard'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-amber-400" />
              <span>Dashboard</span>
            </button>

            {/* 1. Ponto de Venda (PDV) */}
            <button
              onClick={() => setActiveTab('pdv')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'pdv'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Ponto de Venda (PDV)</span>
            </button>

            {/* 2. Gestão de Produtos e Preços (Admin) */}
            <button
              onClick={() => setActiveTab('produtos')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'produtos'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Produtos & Preços</span>
              {!isAdmin && (
                <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded ml-1">
                  Ver
                </span>
              )}
            </button>

            {/* 3. Gestão de Vendedores (Apenas Admin) */}
            {isAdmin && (
              <button
                onClick={() => setActiveTab('vendedores')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'vendedores'
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Vendedores & Equipa</span>
                <span className="text-[10px] bg-red-900/60 text-red-300 px-1.5 py-0.5 rounded font-bold border border-red-700">
                  Admin
                </span>
              </button>
            )}

            {/* 4. Controle de Estoque */}
            <button
              onClick={() => setActiveTab('estoque')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap relative ${
                activeTab === 'estoque'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Controle de Estoque</span>
              {lowStockProducts.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute top-2 right-2" />
              )}
            </button>

            {/* 5. Histórico de Vendas e Fecho de Caixa (Apenas Admin) */}
            {isAdmin && (
              <button
                onClick={() => setActiveTab('vendas')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'vendas'
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Vendas & Fecho de Caixa</span>
                <span className="text-[10px] bg-red-900/60 text-red-300 px-1.5 py-0.5 rounded font-bold border border-red-700">
                  Admin
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modal de Mudar Vendedor / PIN */}
      <PinLoginModal isOpen={isPinModalOpen} onClose={() => setIsPinModalOpen(false)} />

      {/* Modal de Editar Meus Dados */}
      {isProfileModalOpen && (
        <EditProfileModal
          sellerToEdit={currentSeller}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}

      {/* Modal de Configurações da Empresa / NIF */}
      <StoreSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      {/* Modal de Confirmação para Restaurar Dados Padrão */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="bg-slate-900 text-white p-4 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm">Restaurar Dados de Exemplo</h3>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Tem certeza que deseja restaurar todos os produtos, categorias, vendedores e vendas para os dados iniciais de demonstração?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    resetDataToDefaults();
                    setShowResetModal(false);
                  }}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Restaurar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
