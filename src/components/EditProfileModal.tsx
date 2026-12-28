import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Seller, SellerRole } from '../types/store';
import {
  UserCheck,
  X,
  Save,
  KeyRound,
  Shield,
  Phone,
  CreditCard,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface EditProfileModalProps {
  sellerToEdit: Seller | null;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  sellerToEdit,
  onClose,
}) => {
  const { updateSeller, currentSeller } = useStore();

  const isEditingSelf = currentSeller?.id === sellerToEdit?.id;
  const isAdmin = currentSeller?.role === 'administrador';

  const [name, setName] = useState('');
  const [biNumber, setBiNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [role, setRole] = useState<SellerRole>('vendedor');
  const [shift, setShift] = useState<'manha' | 'tarde' | 'integral'>('integral');
  const [commissionRate, setCommissionRate] = useState<number>(1.5);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (sellerToEdit) {
      setName(sellerToEdit.name);
      setBiNumber(sellerToEdit.biNumber);
      setPhone(sellerToEdit.phone);
      setPinCode(sellerToEdit.pinCode);
      setRole(sellerToEdit.role);
      setShift(sellerToEdit.shift);
      setCommissionRate(sellerToEdit.commissionRate);
      setErrorMsg('');
    }
  }, [sellerToEdit]);

  if (!sellerToEdit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('O nome completo não pode estar em branco.');
      return;
    }
    if (!biNumber.trim()) {
      setErrorMsg('O N.º do B.I. é obrigatório.');
      return;
    }
    if (isAdmin && pinCode.length < 4) {
      setErrorMsg('O PIN de segurança deve ter 4 dígitos numéricos.');
      return;
    }

    const success = updateSeller(sellerToEdit.id, {
      name: name.trim(),
      biNumber: biNumber.trim().toUpperCase(),
      phone: phone.trim(),
      pinCode: isAdmin ? pinCode.trim() : sellerToEdit.pinCode,
      shift,
      ...(isAdmin ? { role, commissionRate: Number(commissionRate) || 0 } : {}),
    });

    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              {sellerToEdit.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-base flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-red-500" />
                {isEditingSelf ? 'Editar Meus Dados Pessoais' : `Editar Perfil: ${sellerToEdit.name}`}
              </h3>
              <p className="text-xs text-slate-400">
                {isEditingSelf
                  ? 'Atualize seu nome, B.I., telefone de contacto e PIN de segurança'
                  : 'Alteração de cadastro e credenciais do utilizador'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Manuel Domingos"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-red-500 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                N.º B.I. Angolano *
              </label>
              <input
                type="text"
                required
                value={biNumber}
                onChange={(e) => setBiNumber(e.target.value)}
                placeholder="Ex: 005481234LA042"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase font-bold text-slate-800 focus:bg-white focus:border-red-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Telefone Angola *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex: 923 000 000"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-red-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>PIN / Senha de Acesso</span>
                <KeyRound className="w-3.5 h-3.5 text-amber-500" />
              </label>
              {isAdmin ? (
                <>
                  <input
                    type="password"
                    maxLength={4}
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Ex: 1234"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-center font-mono font-black tracking-widest text-slate-900 focus:bg-white focus:border-amber-500 outline-none transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">PIN de 4 dígitos para acesso ao sistema</p>
                </>
              ) : (
                <>
                  <div className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-center font-mono font-bold tracking-widest text-slate-500 flex items-center justify-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>• • • •</span>
                  </div>
                  <p className="text-[10px] text-amber-700 font-semibold mt-1 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                    Apenas o Administrador pode alterar as senhas.
                  </p>
                </>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Turno de Trabalho
              </label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:border-red-500 outline-none transition-all"
              >
                <option value="integral">Integral (Dia Todo)</option>
                <option value="manha">Manhã</option>
                <option value="tarde">Tarde</option>
              </select>
            </div>
          </div>

          {/* Opções visíveis apenas para Administrador */}
          {isAdmin && (
            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Função no Sistema
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as SellerRole)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
                >
                  <option value="vendedor">Vendedor</option>
                  <option value="administrador">Administrador</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-800 mb-1">
                  Taxa de Comissão (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Guardar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
