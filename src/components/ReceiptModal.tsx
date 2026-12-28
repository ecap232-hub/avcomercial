import React from 'react';
import { Sale } from '../types/store';
import { useStore } from '../context/StoreContext';
import { formatKz, formatAngolanDateTime, PAYMENT_METHOD_LABELS, UNIT_LABELS } from '../utils/formatters';
import { Printer, CheckCircle, X } from 'lucide-react';

interface ReceiptModalProps {
  sale: Sale | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ sale, onClose }) => {
  const { storeInfo } = useStore();

  if (!sale) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8">
        {/* Header de Ações no Modal */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-white">Factura / Recibo Emitido</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Imprimir Recibo
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Conteúdo Impresso do Recibo Formato Angolano */}
        <div className="p-6 text-slate-800 font-mono text-sm bg-amber-50/20 print:p-0 print:bg-white print:text-black">
          {/* Cabeçalho da Empresa */}
          <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
            <h2 className="font-extrabold text-xl tracking-tight text-slate-900 uppercase">
              {storeInfo.name}
            </h2>
            <p className="text-xs text-slate-600 mt-1">{storeInfo.address}</p>
            <p className="text-xs text-slate-600">{storeInfo.city}</p>
            <p className="text-xs font-bold text-slate-700 mt-1">NIF: {storeInfo.nif}</p>
            <p className="text-xs text-slate-600">Tel: {storeInfo.phone}</p>
          </div>

          {/* Dados do Recibo e Cliente */}
          <div className="space-y-1 text-xs border-b border-dashed border-slate-300 pb-3 mb-3">
            <div className="flex justify-between font-bold text-slate-900">
              <span>DOCUMENTO:</span>
              <span>{sale.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Data / Hora:</span>
              <span>{formatAngolanDateTime(sale.date)}</span>
            </div>
            <div className="flex justify-between">
              <span>Vendedor(a):</span>
              <span>{sale.sellerName}</span>
            </div>
            <div className="flex justify-between pt-1 font-semibold text-slate-700">
              <span>Cliente:</span>
              <span>{sale.customerName || 'Consumidor Final'}</span>
            </div>
            {sale.customerNif && (
              <div className="flex justify-between">
                <span>NIF do Cliente:</span>
                <span>{sale.customerNif}</span>
              </div>
            )}
          </div>

          {/* Lista de Itens Comprados */}
          <div className="border-b border-dashed border-slate-300 pb-3 mb-3">
            <div className="grid grid-cols-12 text-[11px] font-bold text-slate-600 mb-2 border-b border-slate-200 pb-1">
              <span className="col-span-6">PRODUTO</span>
              <span className="col-span-2 text-center">QTD</span>
              <span className="col-span-4 text-right">TOTAL (KZ)</span>
            </div>
            <div className="space-y-2 text-xs">
              {sale.items.map((item, index) => (
                <div key={index} className="space-y-0.5">
                  <div className="font-semibold text-slate-900 leading-tight">
                    {item.productName}
                  </div>
                  <div className="grid grid-cols-12 text-[11px] text-slate-600">
                    <span className="col-span-6">
                      {formatKz(item.unitPrice)} / {UNIT_LABELS[item.unit] || 'und'}
                      {item.appliedWholesale && ' (Grosso)'}
                      {item.itemDiscount && item.itemDiscount > 0 ? (
                        <span className="block text-[10px] text-rose-600 font-semibold">
                          Desc. Item: -{formatKz(item.itemDiscount)}
                        </span>
                      ) : null}
                    </span>
                    <span className="col-span-2 text-center font-bold">{item.quantity}</span>
                    <span className="col-span-4 text-right font-bold text-slate-900">
                      {formatKz(item.totalPrice)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resumo Financeiro */}
          <div className="space-y-1.5 text-xs border-b border-dashed border-slate-300 pb-3 mb-3">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatKz(sale.subtotal)}</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between text-rose-600 font-medium">
                <span>Desconto Aplicado:</span>
                <span>- {formatKz(sale.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Imposto IVA (Incluso/Isento):</span>
              <span>{formatKz(sale.ivaTotal)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1 border-t border-slate-300">
              <span>TOTAL A PAGAR:</span>
              <span className="text-red-700">{formatKz(sale.totalAmount)}</span>
            </div>
          </div>

          {/* Pagamento e Troco */}
          <div className="space-y-1 text-xs border-b border-dashed border-slate-300 pb-3 mb-3">
            <div className="flex justify-between font-semibold">
              <span>Forma de Pagamento:</span>
              <span>{PAYMENT_METHOD_LABELS[sale.paymentMethod]?.label || sale.paymentMethod}</span>
            </div>

            {sale.paymentMethod === 'dinheiro' && (
              <>
                <div className="flex justify-between">
                  <span>Valor Recebido (Numerário):</span>
                  <span>{formatKz(sale.amountReceived || sale.totalAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-700 text-sm pt-0.5">
                  <span>TROCO DEVOLVIDO:</span>
                  <span>{formatKz(sale.changeAmount || 0)}</span>
                </div>
              </>
            )}

            {sale.paymentDetails && sale.paymentDetails.length > 0 && (
              <div className="pt-1 space-y-0.5">
                {sale.paymentDetails.map((pd, i) => (
                  <div key={i} className="flex justify-between text-[11px] text-slate-600">
                    <span>
                      • {PAYMENT_METHOD_LABELS[pd.method]?.label || pd.method} {pd.bank ? `(${pd.bank})` : ''}
                      {pd.reference ? ` Ref: ${pd.reference}` : ''}
                    </span>
                    <span>{formatKz(pd.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rodapé Fiscal Angolano */}
          <div className="text-center text-[10px] text-slate-500 space-y-1 pt-1">
            <p className="font-semibold text-slate-700">Obrigado pela preferência!</p>
            <p>Processado por computador • KwanzaGest v1.0 Angola</p>
            <p className="italic">Conserve este recibo para eventuais trocas ou reclamações.</p>
          </div>
        </div>

        {/* Rodapé do Modal */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 print:hidden">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Concluir / Voltar
          </button>
        </div>
      </div>
    </div>
  );
};
