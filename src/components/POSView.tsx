import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCategory, PaymentMethodType, AngolanBank, Sale } from '../types/store';
import {
  formatKz,
  UNIT_LABELS,
} from '../utils/formatters';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Banknote,
  CreditCard,
  Smartphone,
  Building2,
  CheckCircle2,
  AlertCircle,
  Tag,
  FileText,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ReceiptModal } from './ReceiptModal';

export const POSView: React.FC = () => {
  const {
    products,
    categories,
    cart,
    addToCart,
    updateCartItemQty,
    updateCartItemDiscount,
    removeFromCart,
    clearCart,
    completeSale,
    currentSeller,
    addNotification,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'todas'>('todas');
  
  // Estado do Modal de Finalização do Pagamento
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('dinheiro');
  const [amountReceived, setAmountReceived] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<string>('0');
  const [customerName, setCustomerName] = useState<string>('Consumidor Final');
  const [customerNif, setCustomerNif] = useState<string>('999999999');
  const [selectedBank, setSelectedBank] = useState<AngolanBank>('BAI');
  const [transactionRef, setTransactionRef] = useState<string>('');

  // Estado para visualização/impressão do Recibo gerado
  const [lastCompletedSale, setLastCompletedSale] = useState<Sale | null>(null);

  // Filtragem de produtos ativos
  const filteredProducts = products.filter((p) => {
    if (!p.isActive) return false;
    const matchCategory = selectedCategory === 'todas' || p.category === selectedCategory;
    const matchQuery =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchQuery;
  });

  // Totais do Carrinho
  const subtotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);
  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const parsedDiscount = parseFloat(discountAmount);
  const discountVal = Number.isFinite(parsedDiscount)
    ? Math.max(0, Math.min(parsedDiscount, subtotal))
    : 0;
  const grandTotal = Math.max(0, subtotal - discountVal);
  const receivedVal = parseFloat(amountReceived) || 0;
  const changeVal = paymentMethod === 'dinheiro' ? Math.max(0, receivedVal - grandTotal) : 0;

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setAmountReceived(grandTotal.toString());
    setIsPaymentModalOpen(true);
  };

  const handleFinalizeSale = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === 'dinheiro' && receivedVal < grandTotal) {
      addNotification('error', 'O valor recebido em dinheiro é inferior ao total a pagar.');
      return;
    }

    const details = [
      {
        method: paymentMethod,
        amount: grandTotal,
        bank: paymentMethod === 'tpa_multicaixa' || paymentMethod === 'transferencia_bancaria' ? selectedBank : undefined,
        reference: transactionRef || undefined,
      },
    ];

    const saleResult = completeSale(
      paymentMethod,
      details,
      discountVal,
      receivedVal || grandTotal,
      customerName.trim() || 'Consumidor Final',
      customerNif.trim() || '999999999'
    );

    if (saleResult) {
      // Animação de celebração de venda concluída
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.7 },
      });

      setIsPaymentModalOpen(false);
      setDiscountAmount('0');
      setAmountReceived('');
      setTransactionRef('');
      setCustomerName('Consumidor Final');
      setCustomerNif('999999999');
      setLastCompletedSale(saleResult);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LADO ESQUERDO: Catálogo de Produtos e Pesquisa (7 Colunas no Desktop) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Barra de Pesquisa e Filtro de Categoria */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Pesquisar produto por nome ou código SKU (ex: Camisa, Frigorífico, Unitel)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-none transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs bg-slate-200 hover:bg-slate-300 px-2 py-1 rounded-md text-slate-600"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Categorias Filtro em Tabs Pill */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => setSelectedCategory('todas')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === 'todas'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Todas Categorias
              </button>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid de Produtos */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500">
                <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">Nenhum produto encontrado</p>
                <p className="text-xs text-slate-400 mt-1">
                  Tente alterar os termos da busca ou mudar a categoria.
                </p>
              </div>
            ) : (
              filteredProducts.map((prod) => {
                const isOutOfStock = prod.stock.current <= 0;
                const isLowStock = prod.stock.current <= prod.stock.minimum;

                return (
                  <button
                    type="button"
                    key={prod.id}
                    onClick={() => addToCart(prod)}
                    disabled={isOutOfStock}
                    className={`group bg-white p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all relative overflow-hidden ${
                      isOutOfStock
                        ? 'opacity-50 border-slate-200 bg-slate-50 cursor-not-allowed'
                        : 'border-slate-200 hover:border-red-500 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]'
                    }`}
                  >
                    {/* Badge de atacado ou desconto */}
                    {prod.price.wholesalePrice && (
                      <span className="absolute top-2 right-2 bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-amber-200">
                        Atacado
                      </span>
                    )}

                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {UNIT_LABELS[prod.unit]} • SKU: {prod.sku}
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-red-600 transition-colors">
                        {prod.name}
                      </h4>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-end justify-between">
                      <div>
                        <div className="text-sm font-black text-red-600">
                          {formatKz(prod.price.sellingPrice)}
                        </div>
                        {prod.price.wholesalePrice && (
                          <div className="text-[10px] text-slate-500">
                            Grosso: {formatKz(prod.price.wholesalePrice)} (&ge;{prod.price.wholesaleMinQty})
                          </div>
                        )}
                      </div>

                      {/* Pill de Estoque */}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isOutOfStock
                            ? 'bg-slate-200 text-slate-600'
                            : isLowStock
                            ? 'bg-amber-100 text-amber-800 font-extrabold animate-pulse'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isOutOfStock ? 'Esgotado' : `${prod.stock.current} und`}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* LADO DIREITO: Carrinho e Checkout (5 Colunas no Desktop) */}
        <div className="lg:col-span-5 bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col h-[700px] overflow-hidden sticky top-24">
          {/* Header do Carrinho */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-base text-white">Carrinho de Compras</h3>
              <span className="bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                {totalItemsCount}
              </span>
            </div>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-slate-400 hover:text-rose-400 text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpar
              </button>
            )}
          </div>

          {/* Vendedor Atual */}
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 text-xs flex justify-between items-center text-slate-600">
            <span>Operador / Vendedor:</span>
            <span className="font-bold text-slate-900">{currentSeller?.name}</span>
          </div>

          {/* Lista de Itens no Carrinho */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-100">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
                <ShoppingCart className="w-16 h-16 text-slate-200 mb-3 stroke-[1.5]" />
                <p className="font-semibold text-slate-600">Carrinho vazio</p>
                <p className="text-xs text-slate-400 max-w-xs mt-1">
                  Clique nos produtos do catálogo ao lado para adicionar ao pedido de venda.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.productId} className="pt-3 first:pt-0 pb-2 border-b border-slate-100 last:border-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 truncate">{item.productName}</h5>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span>{formatKz(item.unitPrice)} / {UNIT_LABELS[item.unit] || 'und'}</span>
                        {item.appliedWholesale && (
                          <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 text-[9px] font-bold rounded">
                            Preço Grosso
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Controlo de Quantidade */}
                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                      <button
                        onClick={() => updateCartItemQty(item.productId, item.quantity - 1)}
                        className="p-1 hover:bg-white text-slate-700 rounded-lg transition-all"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center font-bold text-xs text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartItemQty(item.productId, item.quantity + 1)}
                        className="p-1 hover:bg-white text-slate-700 rounded-lg transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Total do Item */}
                    <div className="text-right min-w-[85px]">
                      {item.itemDiscount && item.itemDiscount > 0 ? (
                        <>
                          <div className="text-[10px] text-slate-400 line-through">
                            {formatKz(item.unitPrice * item.quantity)}
                          </div>
                          <div className="text-xs font-black text-emerald-700">
                            {formatKz(item.totalPrice)}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs font-black text-slate-900">
                          {formatKz(item.totalPrice)}
                        </div>
                      )}
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-[10px] text-slate-400 hover:text-rose-600 mt-0.5 block ml-auto"
                      >
                        Remover
                      </button>
                    </div>
                  </div>

                  {/* Campo de Desconto Individual do Produto */}
                  <div className="flex items-center justify-between gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
                    <span className="text-[11px] text-slate-600 flex items-center gap-1 font-semibold">
                      <Tag className="w-3 h-3 text-red-500" />
                      Desconto no Produto (KZ):
                    </span>
                    <input
                      type="number"
                      min="0"
                      max={item.unitPrice * item.quantity}
                      placeholder="0"
                      value={item.itemDiscount ? item.itemDiscount : ''}
                      onChange={(e) =>
                        updateCartItemDiscount(item.productId, parseFloat(e.target.value) || 0)
                      }
                      className="w-24 text-right px-2 py-0.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-red-600 focus:ring-1 focus:ring-red-600 outline-none"
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Rodapé e Totais do Carrinho */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({totalItemsCount} itens):</span>
                <span className="font-bold text-slate-900">{formatKz(subtotal)}</span>
              </div>

              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-red-500" />
                  Desconto (KZ):
                </span>
                <input
                  type="number"
                  min="0"
                  max={subtotal}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  className="w-24 text-right px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-1 focus:ring-red-600 outline-none"
                />
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-sm font-extrabold text-slate-900">TOTAL A PAGAR:</span>
                <span className="text-xl font-black text-red-600">{formatKz(grandTotal)}</span>
              </div>
            </div>

            {/* Botão de Finalizar Venda */}
            <button
              onClick={handleOpenCheckout}
              disabled={cart.length === 0}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-red-600/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-sm"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>FINALIZAR VENDA ({formatKz(grandTotal)})</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODAL DE PAGAMENTO & CHECKOUT ANGOLANO */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base text-white">Pagamento e Emissão de Recibo</h3>
              </div>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFinalizeSale} className="p-6 space-y-4">
              {/* Escolha do Método de Pagamento Angolano */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                  Método de Pagamento
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('dinheiro')}
                    className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold text-left transition-all ${
                      paymentMethod === 'dinheiro'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-600/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-emerald-600" />
                    <span>Numerário (Dinheiro)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('tpa_multicaixa')}
                    className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold text-left transition-all ${
                      paymentMethod === 'tpa_multicaixa'
                        ? 'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-600/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <span>TPA Multicaixa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('multicaixa_express')}
                    className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold text-left transition-all ${
                      paymentMethod === 'multicaixa_express'
                        ? 'border-orange-600 bg-orange-50 text-orange-950 ring-2 ring-orange-600/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Smartphone className="w-5 h-5 text-orange-600" />
                    <span>MCX Express</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transferencia_bancaria')}
                    className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold text-left transition-all ${
                      paymentMethod === 'transferencia_bancaria'
                        ? 'border-purple-600 bg-purple-50 text-purple-950 ring-2 ring-purple-600/20'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-purple-600" />
                    <span>Transferência</span>
                  </button>
                </div>
              </div>

              {/* Detalhes para TPA ou Transferência */}
              {(paymentMethod === 'tpa_multicaixa' || paymentMethod === 'transferencia_bancaria') && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Banco Emissor / TPA
                    </label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value as AngolanBank)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none"
                    >
                      <option value="BAI">Banco BAI</option>
                      <option value="BFA">Banco BFA</option>
                      <option value="BIC">Banco BIC</option>
                      <option value="SOL">Banco SOL</option>
                      <option value="ATLANTICO">Banco Atlântico</option>
                      <option value="BCI">Banco BCI</option>
                      <option value="KEVE">Banco KEVE</option>
                      <option value="OUTRO">Outro Banco</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      N.º Transação / Ref
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: TPA-984102"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Cálculo do Troco em Dinheiro */}
              {paymentMethod === 'dinheiro' && (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-emerald-900">Total da Venda:</span>
                    <span className="font-extrabold text-slate-900 text-sm">
                      {formatKz(grandTotal)}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-emerald-950 mb-1">
                      Valor Entregue pelo Cliente (KZ):
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={amountReceived}
                      onChange={(e) => setAmountReceived(e.target.value)}
                      className="w-full text-lg font-black px-3 py-2 bg-white border border-emerald-300 rounded-xl text-emerald-900 focus:ring-2 focus:ring-emerald-600 outline-none"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-emerald-200">
                    <span className="text-xs font-bold text-emerald-900">TROCO A DEVOLVER:</span>
                    <span className="text-xl font-black text-emerald-700">
                      {formatKz(changeVal)}
                    </span>
                  </div>
                </div>
              )}

              {/* Dados do Cliente para Factura/Recibo */}
              <div className="pt-2 space-y-2 border-t border-slate-200">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Nome do Cliente
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      NIF do Cliente
                    </label>
                    <input
                      type="text"
                      value={customerNif}
                      onChange={(e) => setCustomerNif(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Ações */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="flex-1 py-3 border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  EMITIR RECIBO ({formatKz(grandTotal)})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recibo Emitido em Modal / Impressão */}
      <ReceiptModal
        sale={lastCompletedSale}
        onClose={() => setLastCompletedSale(null)}
      />
    </div>
  );
};
