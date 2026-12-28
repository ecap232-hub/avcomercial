import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Seller, SellerRole } from '../types/store';
import { formatKz } from '../utils/formatters';
import {
  Users,
  UserPlus,
  Trash2,
  Shield,
  Phone,
  CreditCard,
  Percent,
  KeyRound,
  AlertTriangle,
  X,
  UserCheck,
  Award,
  UserCog,
} from 'lucide-react';
import { EditProfileModal } from './EditProfileModal';

export const SellersView: React.FC = () => {
  const { sellers, addSeller, deleteSeller, currentSeller } = useStore();

  const isAdmin = currentSeller?.role === 'administrador';

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-950/60 text-red-600 rounded-2xl flex items-center justify-center mx-auto border border-red-200 dark:border-red-800">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Acesso Restrito ao Administrador</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-md mx-auto">
          Apenas utilizadores com o perfil de Administrador têm permissão para aceder e gerir a equipa de vendedores e caixas da loja.
        </p>
      </div>
    );
  }

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [sellerToDelete, setSellerToDelete] = useState<Seller | null>(null);
  const [editingSeller, setEditingSeller] = useState<Seller | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [biNumber, setBiNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [role, setRole] = useState<SellerRole>('vendedor');
  const [shift, setShift] = useState<'manha' | 'tarde' | 'integral'>('integral');
  const [commissionRate, setCommissionRate] = useState<number>(1.5);

  const openAddSellerModal = () => {
    setName('');
    setBiNumber('');
    setPhone('923 ');
    setPinCode('1234');
    setRole('vendedor');
    setShift('integral');
    setCommissionRate(1.5);
    setIsAddModalOpen(true);
  };

  const handleCreateSeller = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !biNumber.trim()) return;

    const success = addSeller({
      name: name.trim(),
      biNumber: biNumber.trim().toUpperCase(),
      phone: phone.trim(),
      pinCode: pinCode.trim() || '0000',
      role,
      shift,
      commissionRate: Number(commissionRate) || 0,
      isActive: true,
    });

    if (success) {
      setIsAddModalOpen(false);
    }
  };

  const handleConfirmDeleteSeller = () => {
    if (!sellerToDelete) return;
    deleteSeller(sellerToDelete.id);
    setSellerToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-red-600" />
            Gestão de Vendedores & Operadores
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Cadastre a equipe comercial, controle PINs de acesso, comissões em Kwanza e desempenhos.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openAddSellerModal}
            className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
          >
            <UserPlus className="w-5 h-5" />
            Cadastrar Novo Vendedor
          </button>
        )}
      </div>

      {/* Grid de Vendedores / Operadores */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sellers.map((seller) => {
          const isCurrentUser = currentSeller?.id === seller.id;
          const totalCommissionKz = (seller.totalSalesAmount * seller.commissionRate) / 100;

          return (
            <div
              key={seller.id}
              className={`bg-white rounded-2xl p-5 border flex flex-col justify-between shadow-sm transition-all hover:shadow-md ${
                isCurrentUser
                  ? 'border-red-500 ring-2 ring-red-500/10'
                  : 'border-slate-200'
              }`}
            >
              <div>
                {/* Header do Card de Vendedor */}
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white text-base shadow-md ${
                        seller.role === 'administrador'
                          ? 'bg-red-600'
                          : seller.role === 'caixa'
                          ? 'bg-emerald-600'
                          : 'bg-blue-600'
                      }`}
                    >
                      {seller.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                        {seller.name}
                        {isCurrentUser && (
                          <span className="text-[10px] bg-red-100 text-red-800 font-extrabold px-1.5 py-0.2 rounded">
                            Eu
                          </span>
                        )}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-500 capitalize">
                        <span className="font-semibold text-slate-700">{seller.role}</span>
                        <span>•</span>
                        <span>Turno: {seller.shift}</span>
                      </div>
                    </div>
                  </div>

                  {/* Ações de Edição e Eliminação */}
                  <div className="flex items-center gap-1">
                    {(isAdmin || isCurrentUser) && (
                      <button
                        onClick={() => setEditingSeller(seller)}
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-1 text-[11px] font-bold"
                        title={isCurrentUser ? "Editar Meus Dados" : "Editar Dados do Utilizador"}
                      >
                        <UserCog className="w-4 h-4 text-slate-600 group-hover:text-red-600" />
                        <span className="hidden sm:inline">Editar</span>
                      </button>
                    )}

                    {isAdmin && (
                      <button
                        onClick={() => setSellerToDelete(seller)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                        title="Eliminar Vendedor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Detalhes de Cadastro Angolano */}
                <div className="py-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>N.º B.I.:</span>
                    <span className="font-mono font-bold text-slate-800">{seller.biNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Telefone:</span>
                    <span className="font-medium text-slate-800">{seller.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>PIN de Acesso:</span>
                    <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-900 font-bold">
                      • • • • ({seller.pinCode})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxa de Comissão:</span>
                    <span className="font-bold text-emerald-700">{seller.commissionRate}%</span>
                  </div>
                </div>
              </div>

              {/* Estatísticas de Vendas e Comissões */}
              <div className="pt-3 border-t border-slate-100 bg-slate-50/80 -mx-5 -mb-5 p-4 rounded-b-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    Vendas Concluídas:
                  </span>
                  <span className="font-bold text-slate-900">{seller.totalSalesCount} pedidos</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Volume Total Vendido:</span>
                  <span className="font-bold text-slate-900">{formatKz(seller.totalSalesAmount)}</span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80 font-bold">
                  <span className="text-emerald-900">Comissão Acumulada:</span>
                  <span className="text-emerald-700 text-sm font-black">{formatKz(totalCommissionKz)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: CADASTRAR VENDEDOR */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-red-500" />
                Cadastrar Novo Vendedor / Operador
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSeller} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Manuel Domingos Kipupa"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  N.º do Bilhete de Identidade (B.I. Angolano) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 005481234LA042"
                  value={biNumber}
                  onChange={(e) => setBiNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono uppercase outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Telefone Angola *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="923 000 000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    PIN de Acesso (4 Dígitos) *
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="1234"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-center font-mono font-bold tracking-widest outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Função no Sistema
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as SellerRole)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold outline-none"
                  >
                    <option value="vendedor">Vendedor</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Turno de Trabalho
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold outline-none"
                  >
                    <option value="integral">Integral (Dia Todo)</option>
                    <option value="manha">Manhã</option>
                    <option value="tarde">Tarde</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-800 mb-1">
                  Taxa de Comissão sobre Vendas (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 outline-none"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Cadastrar Vendedor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRMAÇÃO DE ELIMINAÇÃO DE VENDEDOR (ADMIN) */}
      {sellerToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-rose-200">
            <div className="bg-rose-600 text-white p-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-white" />
              <h3 className="font-bold text-sm">Eliminar Vendedor</h3>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-700 leading-relaxed">
                Tem certeza que deseja eliminar o(a) vendedor(a){' '}
                <strong className="text-rose-600">{sellerToDelete.name}</strong>?
              </p>
              <p className="text-[11px] text-slate-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                Esta ação removerá a conta do vendedor e impedirá que ele acesse o sistema pelo PIN.
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setSellerToDelete(null)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmDeleteSeller}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Eliminar Registro
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: EDITAR DADOS DO UTILIZADOR */}
      {editingSeller && (
        <EditProfileModal
          sellerToEdit={editingSeller}
          onClose={() => setEditingSeller(null)}
        />
      )}
    </div>
  );
};
