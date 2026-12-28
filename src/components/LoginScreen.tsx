import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Seller } from '../types/store';
import {
  Store,
  Shield,
  UserCheck,
  Lock,
  Delete,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Briefcase,
  Sun,
  Moon,
} from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { sellers, storeInfo, login, theme, toggleTheme } = useStore();

  const activeSellers = sellers.filter((s) => s.isActive);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(activeSellers[0] || null);
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    if (!selectedSeller || !activeSellers.some((s) => s.id === selectedSeller.id)) {
      setSelectedSeller(activeSellers[0] || null);
      setPin('');
      setErrorMsg('');
    }
  }, [sellers]);

  // Atualizar relógio em tempo real
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('pt-AO', {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Suporte para digitação física no teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedSeller) return;

      if (e.key >= '0' && e.key <= '9') {
        if (pin.length < 4) {
          setPin((prev) => prev + e.key);
          setErrorMsg('');
        }
      } else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
        setErrorMsg('');
      } else if (e.key === 'Escape') {
        setPin('');
        setErrorMsg('');
      } else if (e.key === 'Enter') {
        if (pin.length === 4) {
          submitLogin(pin);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSeller, pin]);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setErrorMsg('');

      // Auto submeter quando atingir 4 dígitos
      if (newPin.length === 4) {
        submitLogin(newPin);
      }
    }
  };

  const handleClear = () => {
    setPin('');
    setErrorMsg('');
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const submitLogin = (pinToTest: string) => {
    if (!selectedSeller) {
      setErrorMsg('Por favor, selecione um operador para iniciar a sessão.');
      return;
    }

    if (pinToTest.length < 4) {
      setErrorMsg('O PIN deve conter exatamente 4 dígitos.');
      return;
    }

    const success = login(selectedSeller.id, pinToTest);
    if (!success) {
      setErrorMsg('PIN de segurança incorreto. Tente novamente.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-red-600 selection:text-white">
      {/* Top Banner de Identificação da Empresa */}
      <header className="bg-slate-900/90 border-b border-slate-800/80 px-4 sm:px-8 py-4 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-xl ring-2 ring-red-500/30">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-xl text-white tracking-tight">{storeInfo.name}</h1>
                <span className="text-[10px] bg-red-600/30 border border-red-500/50 text-red-300 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Angola
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
                <span>NIF: {storeInfo.nif}</span>
                <span>•</span>
                <span>{storeInfo.city}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium justify-end">
                <Clock className="w-3.5 h-3.5 text-red-500" />
                <span className="capitalize">{currentTime}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Terminal POS & Ponto de Venda • Luanda
              </p>
            </div>

            <button
              onClick={toggleTheme}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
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
          </div>
        </div>
      </header>

      {/* Container Principal de Login */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Lado Esquerdo: Seleção do Operador / Vendedor */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-2xl backdrop-blur-xl space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-red-500" />
                  Selecione o Utilizador / Vendedor
                </h2>
                <span className="text-xs font-semibold text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                  {activeSellers.length} Utilizadores Ativos
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Escolha a sua conta para aceder ao sistema de gestão comercial e emitir vendas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {activeSellers.map((seller) => {
                const isSelected = selectedSeller?.id === seller.id;
                const isAdmin = seller.role === 'administrador';

                return (
                  <button
                    key={seller.id}
                    type="button"
                    onClick={() => {
                      setSelectedSeller(seller);
                      setPin('');
                      setErrorMsg('');
                    }}
                    className={`p-4 rounded-2xl text-left border transition-all relative overflow-hidden flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-red-950/40 border-red-500 text-white ring-2 ring-red-500/40 shadow-lg shadow-red-950/50'
                        : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-0 right-0 w-12 h-12 bg-red-600/20 rounded-bl-2xl flex items-start justify-end p-2 text-red-400">
                        <CheckCircle2 className="w-5 h-5 text-red-400" />
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm text-white shadow-md ${
                          isAdmin
                            ? 'bg-gradient-to-br from-red-600 to-amber-600'
                            : 'bg-slate-700'
                        }`}
                      >
                        {isAdmin ? <Shield className="w-5 h-5" /> : seller.name.substring(0, 2).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <h3 className="font-bold text-sm text-white truncate">{seller.name}</h3>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          BI: {seller.biNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-800">
                      <span
                        className={`px-2 py-0.5 rounded-md font-extrabold uppercase text-[10px] ${
                          isAdmin
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {seller.role}
                      </span>

                      <span className="text-slate-400 font-medium capitalize flex items-center gap-1">
                        <Briefcase className="w-3 h-3 text-slate-500" />
                        Turno: {seller.shift}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lado Direito: Teclado Numérico & Inserção de PIN */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-2xl backdrop-blur-xl flex flex-col justify-between space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-red-500 mx-auto shadow-inner">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black text-white">Código PIN de Segurança</h2>
              <p className="text-xs text-slate-400">
                Operador selecionado:{' '}
                <strong className="text-red-400">{selectedSeller?.name || 'Nenhum'}</strong>
              </p>
            </div>

            {/* Display de Marcadores de PIN (4 Dígitos) */}
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-4 py-4 bg-slate-950 rounded-2xl border border-slate-800 shadow-inner">
                {[0, 1, 2, 3].map((index) => {
                  const hasDigit = pin.length > index;
                  return (
                    <div
                      key={index}
                      className={`w-12 h-14 rounded-xl flex items-center justify-center text-2xl font-mono font-black transition-all ${
                        hasDigit
                          ? 'bg-red-600 text-white border border-red-500 shadow-lg shadow-red-600/40 scale-105'
                          : 'bg-slate-900 border border-slate-800 text-slate-600'
                      }`}
                    >
                      {hasDigit ? '•' : ''}
                    </div>
                  );
                })}
              </div>

              {/* Mensagem de Erro */}
              {errorMsg ? (
                <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl text-xs font-semibold animate-in fade-in zoom-in-95">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 text-center font-mono">
                  Introduza os 4 dígitos no teclado virtual ou físico.
                </p>
              )}
            </div>

            {/* Teclado Numérico Touch / Click */}
            <div className="grid grid-cols-3 gap-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleKeyPress(num)}
                  className="py-3.5 bg-slate-800 hover:bg-slate-700 active:bg-red-600 text-white font-mono font-bold text-xl rounded-2xl border border-slate-700/80 shadow-md transition-all active:scale-95"
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                onClick={handleClear}
                className="py-3.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-wider rounded-2xl border border-slate-800 transition-all active:scale-95 flex items-center justify-center"
                title="Limpar PIN"
              >
                Limpar
              </button>

              <button
                type="button"
                onClick={() => handleKeyPress('0')}
                className="py-3.5 bg-slate-800 hover:bg-slate-700 active:bg-red-600 text-white font-mono font-bold text-xl rounded-2xl border border-slate-700/80 shadow-md transition-all active:scale-95"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                className="py-3.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-2xl border border-slate-800 transition-all active:scale-95 flex items-center justify-center"
                title="Apagar último dígito"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            {/* Botão de Entrar no Sistema */}
            <button
              type="button"
              onClick={() => submitLogin(pin)}
              disabled={!selectedSeller || pin.length < 4}
              className="w-full py-4 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 active:from-red-700 active:to-amber-700 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-red-900/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Iniciar Sessão no Caixa</span>
            </button>
          </div>

        </div>
      </main>

      {/* Footer de Rodapé com Créditos e Segurança */}
      <footer className="bg-slate-900 border-t border-slate-800 px-4 sm:px-8 py-4 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>
            KwanzaGest Software Comercial • Todos os direitos reservados.
          </p>
          <p className="font-mono text-[11px] text-slate-600">
            Acesso Restrito & Protected System • Luanda - Angola
          </p>
        </div>
      </footer>
    </div>
  );
};
