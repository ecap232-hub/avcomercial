import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Sale } from '../types/store';
import { formatKz, formatAngolanDateTime, PAYMENT_METHOD_LABELS } from '../utils/formatters';
import {
  TrendingUp,
  Receipt,
  Printer,
  XCircle,
  Banknote,
  CreditCard,
  Smartphone,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Calendar,
  Users,
  Trash2,
  Shield,
} from 'lucide-react';
import { ReceiptModal } from './ReceiptModal';

export const SalesHistoryView: React.FC = () => {
  const { sales, cancelSale, clearSalesHistory, currentSeller } = useStore();

  const isAdmin = currentSeller?.role === 'administrador';

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-950/60 text-red-600 rounded-2xl flex items-center justify-center mx-auto border border-red-200 dark:border-red-800">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Acesso Restrito ao Administrador</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-md mx-auto">
          Apenas utilizadores com o perfil de Administrador têm permissão para aceder e consultar o histórico de vendas e fecho de caixa.
        </p>
      </div>
    );
  }

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPaymentFilter, setSelectedPaymentFilter] = useState<string>('todos');
  const [selectedSaleForReceipt, setSelectedSaleForReceipt] = useState<Sale | null>(null);
  const [saleToCancel, setSaleToCancel] = useState<Sale | null>(null);
  const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);

  // Cálculos do Fecho de Caixa
  const activeSales = sales.filter((s) => s.status === 'concluida');

  const totalRevenueKz = activeSales.reduce((acc, s) => acc + s.totalAmount, 0);

  const totalCashKz = activeSales
    .filter((s) => s.paymentMethod === 'dinheiro')
    .reduce((acc, s) => acc + s.totalAmount, 0);

  const totalTpaKz = activeSales
    .filter((s) => s.paymentMethod === 'tpa_multicaixa')
    .reduce((acc, s) => acc + s.totalAmount, 0);

  const totalMcxKz = activeSales
    .filter((s) => s.paymentMethod === 'multicaixa_express' || s.paymentMethod === 'transferencia_bancaria')
    .reduce((acc, s) => acc + s.totalAmount, 0);

  const filteredSales = sales.filter((sale) => {
    const matchQuery =
      sale.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.customerName && sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchPayment =
      selectedPaymentFilter === 'todos' || sale.paymentMethod === selectedPaymentFilter;
    return matchQuery && matchPayment;
  });

  const handleConfirmCancel = () => {
    if (!saleToCancel) return;
    cancelSale(saleToCancel.id);
    setSaleToCancel(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Resumo do Fecho de Caixa em Kwanza */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Faturação Total (Caixa)</p>
              <h3 className="text-2xl font-black text-red-500 mt-1">
                {formatKz(totalRevenueKz, false)}
              </h3>
            </div>
            <div className="p-2.5 bg-red-600/20 text-red-400 rounded-xl border border-red-500/30">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            {activeSales.length} vendas concluídas
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Em Numerário (Dinheiro)</p>
              <h3 className="text-xl font-extrabold text-emerald-700 mt-1">
                {formatKz(totalCashKz, false)}
              </h3>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <Banknote className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Valores físicos na gaveta</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">TPA Multicaixa</p>
              <h3 className="text-xl font-extrabold text-blue-700 mt-1">
                {formatKz(totalTpaKz, false)}
              </h3>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Entradas via terminal TPA</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">MCX Express / Transf.</p>
              <h3 className="text-xl font-extrabold text-purple-700 mt-1">
                {formatKz(totalMcxKz, false)}
              </h3>
            </div>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
              <Smartphone className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Pagamentos digitais e banco</p>
        </div>
      </div>

      {/* Tabela de Vendas */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-red-600" />
            Histórico de Recibos Emitidos
          </h3>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar recibo, vendedor ou cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <select
              value={selectedPaymentFilter}
              onChange={(e) => setSelectedPaymentFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="todos">Todas Formas de Pagamento</option>
              <option value="dinheiro">Dinheiro (Numerário)</option>
              <option value="tpa_multicaixa">TPA Multicaixa</option>
              <option value="multicaixa_express">MCX Express</option>
              <option value="transferencia_bancaria">Transferência Bancária</option>
            </select>

            {isAdmin && sales.length > 0 && (
              <button
                onClick={() => setShowClearHistoryModal(true)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                title="Apagar todo o histórico de vendas e recibos"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Limpar Histórico</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="p-3">Data / Hora</th>
                <th className="p-3">Documento / Recibo</th>
                <th className="p-3">Vendedor(a)</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Pagamento</th>
                <th className="p-3">Valor Total (Kz)</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Nenhuma venda registrada até o momento.
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => {
                  const isCanceled = s.status === 'cancelada';

                  return (
                    <tr
                      key={s.id}
                      className={`hover:bg-slate-50 ${isCanceled ? 'opacity-60 bg-slate-50/50' : ''}`}
                    >
                      <td className="p-3 font-mono text-[11px] text-slate-500">
                        {formatAngolanDateTime(s.date)}
                      </td>

                      <td className="p-3 font-mono font-bold text-slate-900">{s.receiptNumber}</td>

                      <td className="p-3 font-medium text-slate-800">{s.sellerName}</td>

                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{s.customerName || 'Consumidor Final'}</div>
                        {s.customerNif && (
                          <div className="text-[10px] text-slate-400">NIF: {s.customerNif}</div>
                        )}
                      </td>

                      <td className="p-3 font-medium">
                        {PAYMENT_METHOD_LABELS[s.paymentMethod]?.label || s.paymentMethod}
                      </td>

                      <td className="p-3 font-black text-slate-900 text-sm">
                        {formatKz(s.totalAmount)}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            isCanceled
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Reimprimir Recibo */}
                          <button
                            onClick={() => setSelectedSaleForReceipt(s)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px]"
                            title="Reimprimir Recibo"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Recibo
                          </button>

                          {/* Cancelar Venda (Admin) */}
                          {isAdmin && !isCanceled && (
                            <button
                              onClick={() => setSaleToCancel(s)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Cancelar Venda / Devolver Estoque"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Impressão do Recibo Selecionado */}
      <ReceiptModal
        sale={selectedSaleForReceipt}
        onClose={() => setSelectedSaleForReceipt(null)}
      />

      {/* Modal de Confirmação de Limpeza do Histórico de Vendas (Admin) */}
      {showClearHistoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-rose-200 dark:border-rose-900/60">
            <div className="bg-rose-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-white" />
                <h3 className="font-bold text-sm">Limpar Histórico de Vendas</h3>
              </div>
              <button
                onClick={() => setShowClearHistoryModal(false)}
                className="text-rose-100 hover:text-white"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                Tem certeza de que deseja apagar permanentemente todo o histórico de{' '}
                <strong className="text-rose-600">{sales.length} vendas</strong> e recibos emitidos?
              </p>
              <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 rounded-xl text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Atenção: Os registos de faturação e caixa acumulados serão zerados. Os estoques atuais não serão alterados.
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowClearHistoryModal(false)}
                  className="flex-1 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    clearSalesHistory();
                    setShowClearHistoryModal(false);
                  }}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Apagar Tudo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Cancelamento de Venda (Admin) */}
      {saleToCancel && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-rose-200">
            <div className="bg-rose-600 text-white p-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-white" />
              <h3 className="font-bold text-sm">Cancelar Venda e Estornar Estoque</h3>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-700 leading-relaxed">
                Tem certeza que deseja cancelar a venda{' '}
                <strong className="text-rose-600">{saleToCancel.receiptNumber}</strong> no valor de{' '}
                <strong>{formatKz(saleToCancel.totalAmount)}</strong>?
              </p>
              <p className="text-[11px] text-slate-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                Esta ação devolverá automaticamente todos os itens ao estoque da loja.
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setSaleToCancel(null)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Manter Venda
                </button>
                <button
                  onClick={handleConfirmCancel}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Confirmar Cancelamento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
