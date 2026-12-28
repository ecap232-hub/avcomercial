import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Seller } from '../types/store';
import { ShieldCheck, UserCheck, Lock, X } from 'lucide-react';

interface PinLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PinLoginModal: React.FC<PinLoginModalProps> = ({ isOpen, onClose }) => {
  const { sellers, currentSeller, setCurrentSeller, addNotification } = useStore();
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(currentSeller);
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      const freshCurrent = currentSeller
        ? sellers.find((s) => s.id === currentSeller.id && s.isActive) || sellers.find((s) => s.isActive) || null
        : sellers.find((s) => s.isActive) || null;
      setSelectedSeller(freshCurrent);
      setPin('');
      setErrorMsg('');
    }
  }, [isOpen, currentSeller, sellers]);

  if (!isOpen) return null;

  const handleSelectSeller = (seller: Seller) => {
    setSelectedSeller(seller);
    setPin('');
    setErrorMsg('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeller) return;

    if (selectedSeller.pinCode === pin) {
      setCurrentSeller(selectedSeller);
      addNotification('success', `Sessão iniciada como ${selectedSeller.name} (${selectedSeller.role.toUpperCase()})`);
      onClose();
      setPin('');
      setErrorMsg('');
    } else {
      setErrorMsg('PIN de segurança incorreto. Tente novamente.');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Mudar de Vendedor / Operador</h3>
              <p className="text-xs text-slate-400">Selecione e digite o PIN de 4 dígitos</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-5">
          {/* Seleção do Vendedor */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Selecione o Utilizador
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {sellers
                .filter((s) => s.isActive)
                .map((seller) => {
                  const isSelected = selectedSeller?.id === seller.id;
                  return (
                    <button
                      type="button"
                      key={seller.id}
                      onClick={() => handleSelectSeller(seller)}
                      className={`flex items-center justify-between p-3 rounded-xl text-left border transition-all ${
                        isSelected
                          ? 'border-red-600 bg-red-50 text-red-950 font-semibold ring-2 ring-red-600/20'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            seller.role === 'administrador'
                              ? 'bg-red-600 text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {seller.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{seller.name}</div>
                          <div className="text-xs text-slate-500 capitalize">
                            {seller.role} • Tel: {seller.phone}
                          </div>
                        </div>
                      </div>
                      {isSelected && <UserCheck className="w-5 h-5 text-red-600" />}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Campo de PIN */}
          {selectedSeller && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-600">
                Introduza o PIN de {selectedSeller.name.split(' ')[0]}
              </label>
              <div className="relative">
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • •"
                  autoFocus
                  className="w-full text-center text-2xl tracking-[1em] font-mono py-3 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-none transition-all"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              </div>
              {errorMsg && <p className="text-xs text-rose-600 font-medium">{errorMsg}</p>}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!selectedSeller || pin.length < 4}
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
