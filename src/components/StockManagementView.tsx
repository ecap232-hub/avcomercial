import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { StockMovement, StockMovementType } from '../types/store';
import { formatKz, formatAngolanDateTime, UNIT_LABELS } from '../utils/formatters';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Package,
  Boxes,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  X,
  History,
  Trash2,
  TrendingUp,
} from 'lucide-react';

export const StockManagementView: React.FC = () => {
  const { products, stockMovements, lowStockProducts, updateProductStock, clearStockMovementsHistory, currentSeller } = useStore();

  const isAdmin = currentSeller?.role === 'administrador';

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('todos');
  const [restockProduct, setRestockProduct] = useState<any | null>(null);
  const [qtyToAdd, setQtyToAdd] = useState<number>(20);
  const [reasonText, setReasonText] = useState('Reabastecimento Urgente de Loja');
  const [showClearMovementsModal, setShowClearMovementsModal] = useState(false);

  // Cálculos Financeiros de Estoque
  const totalCostValueValuation = products.reduce(
    (acc, p) => acc + p.price.costPrice * p.stock.current,
    0
  );

  const totalRetailSalesValuation = products.reduce(
    (acc, p) => acc + p.price.sellingPrice * p.stock.current,
    0
  );

  const totalProjectedProfitValuation = products.reduce(
    (acc, p) => acc + (p.price.sellingPrice - p.price.costPrice) * p.stock.current,
    0
  );

  const filteredMovements = stockMovements.filter((mov) => {
    const matchQuery =
      mov.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.performedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = filterType === 'todos' || mov.type === filterType;
    return matchQuery && matchType;
  });

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;

    updateProductStock(restockProduct.id, Number(qtyToAdd), reasonText);
    setRestockProduct(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Cards de Métricas do Estoque */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-3'} gap-4`}>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Total de Itens</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{products.length}</h3>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Boxes className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Variedade de SKUs em catálogo</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Alertas de Ruptura</p>
              <h3 className="text-2xl font-black text-amber-600 mt-1">
                {lowStockProducts.length}
              </h3>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Produtos no nível mínimo de segurança</p>
        </div>

        {isAdmin && (
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Capital em Custo</p>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  {formatKz(totalCostValueValuation, false)}
                </h3>
              </div>
              <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
                <Package className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Valor de compra investido em Kz</p>
          </div>
        )}

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Faturação Estimada</p>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                {formatKz(totalRetailSalesValuation, false)}
              </h3>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <ArrowUpRight className="w-6 h-6" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Projeção de faturação bruta em Kz</p>
        </div>

        {isAdmin && (
          <div className="bg-emerald-50/80 p-5 rounded-2xl shadow-sm border border-emerald-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-emerald-800 uppercase">Lucro Previsto</p>
                <h3 className="text-xl font-black text-emerald-700 mt-1">
                  +{formatKz(totalProjectedProfitValuation, false)}
                </h3>
              </div>
              <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-2">Projeção líquida de ganho</p>
          </div>
        )}
      </div>

      {/* Lista de Alertas de Ruptura Urgente */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-200 p-5 rounded-2xl space-y-3">
          <h3 className="font-extrabold text-amber-900 text-sm flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Produtos que Requerem Reabastecimento Imediato
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-sm flex items-center justify-between"
              >
                <div>
                  <h5 className="font-bold text-slate-900 text-xs">{p.name}</h5>
                  <p className="text-[11px] text-slate-500">
                    Estoque Atual: <strong className="text-rose-600">{p.stock.current} und</strong> (Mín: {p.stock.minimum})
                  </p>
                </div>
                <button
                  onClick={() => {
                    setRestockProduct(p);
                    setQtyToAdd(25);
                  }}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-sm"
                >
                  Repor
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabela de Histórico de Movimentações de Estoque */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-red-600" />
            Histórico de Movimentação de Estoque
          </h3>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filtrar por produto ou responsável..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="todos">Todos os Tipos</option>
              <option value="entrada_fornecedor">Entrada Fornecedor</option>
              <option value="venda">Saída Venda</option>
              <option value="devolucao">Devolução</option>
              <option value="ajuste_manual">Ajuste / Perda</option>
            </select>

            {isAdmin && stockMovements.length > 0 && (
              <button
                onClick={() => setShowClearMovementsModal(true)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                title="Apagar todo o histórico de entradas e saídas de estoque"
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
                <th className="p-3">Produto</th>
                <th className="p-3">Tipo de Movimento</th>
                <th className="p-3">Qtd</th>
                <th className="p-3">Anterior &rarr; Novo</th>
                <th className="p-3">Motivo / Razão</th>
                <th className="p-3">Operador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    Nenhum movimento registrado.
                  </td>
                </tr>
              ) : (
                filteredMovements.map((mov) => {
                  const isPositive = mov.type === 'entrada_fornecedor' || mov.type === 'devolucao';

                  return (
                    <tr key={mov.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono text-[11px] text-slate-500">
                        {formatAngolanDateTime(mov.date)}
                      </td>

                      <td className="p-3 font-bold text-slate-900">{mov.productName}</td>

                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            mov.type === 'venda'
                              ? 'bg-blue-100 text-blue-800'
                              : mov.type === 'entrada_fornecedor'
                              ? 'bg-emerald-100 text-emerald-800'
                              : mov.type === 'devolucao'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {mov.type.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="p-3">
                        <span
                          className={`font-black ${
                            isPositive ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isPositive ? `+${mov.quantity}` : `-${mov.quantity}`}
                        </span>
                      </td>

                      <td className="p-3 font-mono text-[11px] text-slate-600">
                        {mov.previousStock} &rarr; <strong className="text-slate-900">{mov.newStock}</strong>
                      </td>

                      <td className="p-3 text-slate-600 italic max-w-xs truncate">
                        {mov.reason || 'Sem motivo informado'}
                      </td>

                      <td className="p-3 font-semibold text-slate-800">{mov.performedBy}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE REABASTECIMENTO RÁPIDO */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Dar Entrada no Estoque</h3>
              <button onClick={() => setRestockProduct(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRestockSubmit} className="p-5 space-y-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <h5 className="font-bold text-slate-900 text-sm">{restockProduct.name}</h5>
                <p className="text-xs text-slate-500 mt-0.5">
                  Estoque Atual: <strong className="text-slate-900">{restockProduct.stock.current} und</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantidade a Adicionar
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={qtyToAdd}
                  onChange={(e) => setQtyToAdd(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-lg font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo da Entrada
                </label>
                <input
                  type="text"
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRestockProduct(null)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Confirmar Reposição
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal de Confirmação de Limpeza de Movimentações de Estoque (Admin) */}
      {showClearMovementsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-rose-200 dark:border-rose-900/60">
            <div className="bg-rose-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-white" />
                <h3 className="font-bold text-sm">Limpar Histórico de Movimentação</h3>
              </div>
              <button
                onClick={() => setShowClearMovementsModal(false)}
                className="text-rose-100 hover:text-white"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                Tem certeza de que deseja apagar permanentemente todo o registo de{' '}
                <strong className="text-rose-600">{stockMovements.length} movimentações</strong> (entradas, saídas e vendas) de estoque?
              </p>
              <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 rounded-xl text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Atenção: Apenas o registo do histórico de auditoria será apagado. A quantidade atual de estoque dos produtos cadastrados permanecerá inalterada.
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowClearMovementsModal(false)}
                  className="flex-1 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    clearStockMovementsHistory();
                    setShowClearMovementsModal(false);
                  }}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Apagar Registos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
