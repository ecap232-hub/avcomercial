import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, ProductCategory, UnitType, IVAStatus } from '../types/store';
import {
  formatKz,
  CATEGORY_LABELS,
  UNIT_LABELS,
  IVA_LABELS,
  calculateProfitMargin,
} from '../utils/formatters';
import { CategoryManagerModal } from './CategoryManagerModal';
import {
  Package,
  Plus,
  Trash2,
  Edit2,
  Search,
  AlertTriangle,
  ShieldAlert,
  X,
  DollarSign,
  TrendingUp,
  Tag,
} from 'lucide-react';

export const ProductsAndPricesView: React.FC = () => {
  const {
    products,
    categories,
    addProduct,
    updateProductPrice,
    updateProductStock,
    deleteProduct,
    currentSeller,
  } = useStore();

  const isAdmin = currentSeller?.role === 'administrador';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'todas'>('todas');

  // Modais
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingPriceProduct, setEditingPriceProduct] = useState<Product | null>(null);
  const [stockAdjustProduct, setStockAdjustProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Form de Novo Produto
  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('recargas_electronicas');
  const [newUnit, setNewUnit] = useState<UnitType>('unidade');
  const [newCostPrice, setNewCostPrice] = useState<number>(1000);
  const [newSellingPrice, setNewSellingPrice] = useState<number>(1400);
  const [newWholesalePrice, setNewWholesalePrice] = useState<number>(1300);
  const [newWholesaleMinQty, setNewWholesaleMinQty] = useState<number>(10);
  const [newIvaType, setNewIvaType] = useState<IVAStatus>('iva_14');
  const [newInitialStock, setNewInitialStock] = useState<number>(20);
  const [newMinStock, setNewMinStock] = useState<number>(5);
  const [newSupplier, setNewSupplier] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Form de Edição de Preço
  const [editCost, setEditCost] = useState<number>(0);
  const [editSelling, setEditSelling] = useState<number>(0);
  const [editWholesale, setEditWholesale] = useState<number>(0);
  const [editWholesaleMinQty, setEditWholesaleMinQty] = useState<number>(5);

  // Form de Ajuste de Estoque
  const [stockAddQty, setStockAddQty] = useState<number>(10);
  const [stockReason, setStockReason] = useState('Reabastecimento / Compra de Lote');

  // Filtragem de produtos
  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'todas' || p.category === selectedCategory;
    const matchQuery =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchQuery;
  });

  const openAddModal = () => {
    setNewName('');
    setNewSku(`PRD-${Math.floor(1000 + Math.random() * 9000)}`);
    if (!categories.some((c) => c.id === newCategory)) {
      setNewCategory(categories[0]?.id || 'geral');
    }
    setNewUnit('unidade');
    setNewIvaType('iva_14');
    setNewCostPrice(2000);
    setNewSellingPrice(2800);
    setNewWholesalePrice(2600);
    setNewWholesaleMinQty(5);
    setNewInitialStock(30);
    setNewMinStock(10);
    setNewSupplier('');
    setNewLocation('');
    setIsAddProductOpen(true);
  };

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    addProduct({
      name: newName.trim(),
      sku: newSku.trim() || `PRD-${Date.now()}`,
      category: newCategory,
      unit: newUnit,
      price: {
        costPrice: Number(newCostPrice),
        sellingPrice: Number(newSellingPrice),
        wholesalePrice: newWholesalePrice ? Number(newWholesalePrice) : undefined,
        wholesaleMinQty: newWholesaleMinQty ? Number(newWholesaleMinQty) : undefined,
        profitMargin: calculateProfitMargin(Number(newCostPrice), Number(newSellingPrice)),
        ivaType: newIvaType,
      },
      stock: {
        current: Number(newInitialStock),
        minimum: Number(newMinStock),
      },
      supplier: newSupplier.trim() || undefined,
      location: newLocation.trim() || undefined,
      isActive: true,
    });

    setIsAddProductOpen(false);
  };

  const openEditPriceModal = (product: Product) => {
    setEditingPriceProduct(product);
    setEditCost(product.price.costPrice);
    setEditSelling(product.price.sellingPrice);
    setEditWholesale(product.price.wholesalePrice || 0);
    setEditWholesaleMinQty(product.price.wholesaleMinQty || 5);
  };

  const handleSavePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPriceProduct) return;

    updateProductPrice(editingPriceProduct.id, {
      costPrice: Number(editCost),
      sellingPrice: Number(editSelling),
      wholesalePrice: editWholesale ? Number(editWholesale) : undefined,
      wholesaleMinQty: editWholesaleMinQty ? Number(editWholesaleMinQty) : undefined,
    });

    setEditingPriceProduct(null);
  };

  const handleSaveStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockAdjustProduct) return;

    updateProductStock(stockAdjustProduct.id, Number(stockAddQty), stockReason);
    setStockAdjustProduct(null);
  };

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    deleteProduct(productToDelete.id);
    setProductToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Banner de Aviso do Permissões */}
      {!isAdmin && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Modo de Consulta (Apenas Administrador pode alterar)</h4>
              <p className="text-xs text-amber-700">
                Inicie sessão como Administrador via PIN para cadastrar novos produtos, alterar preços ou eliminar itens do catálogo.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cabeçalho da Seção */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-red-600" />
            Catálogo de Produtos & Preços
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gerencie o inventário de produtos, margens de lucro, preços de atacado e retalho em Kwanza (KZ).
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-900 border border-slate-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <Tag className="w-4 h-4 text-amber-400" />
              Gerir Categorias
            </button>
            <button
              onClick={openAddModal}
              className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <Plus className="w-5 h-5" />
              Cadastrar Novo Produto
            </button>
          </div>
        )}
      </div>

      {/* Cartões de Indicadores Gerais de Lucro Previsto e Estoque */}
      <div className={`grid grid-cols-1 ${isAdmin ? 'sm:grid-cols-3' : ''} gap-4`}>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Total de Produtos</span>
            <div className="p-2 bg-slate-100 rounded-xl text-slate-600">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 mt-2">{products.length} itens</p>
          <p className="text-[11px] text-slate-400 mt-1">Ativos e cadastrados no catálogo</p>
        </div>

        {isAdmin && (
          <>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Capital Investido (Custo)</span>
                <div className="p-2 bg-slate-100 rounded-xl text-slate-600">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <p className="text-xl font-black text-slate-900 mt-2">
                {formatKz(products.reduce((acc, p) => acc + p.price.costPrice * p.stock.current, 0), false)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Custo total dos produtos em estoque</p>
            </div>

            <div className="bg-emerald-50/80 p-4 rounded-2xl shadow-sm border border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 uppercase">Lucro Previsto em Estoque</span>
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <p className="text-xl font-black text-emerald-700 mt-2">
                +{formatKz(products.reduce((acc, p) => acc + (p.price.sellingPrice - p.price.costPrice) * p.stock.current, 0), false)}
              </p>
              <p className="text-[11px] text-emerald-600 mt-1 font-semibold">
                Projeção de ganho líquido com estoque atual
              </p>
            </div>
          </>
        )}
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por produto ou código de referência (SKU)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 outline-none"
        >
          <option value="todas">Todas as Categorias</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tabela de Produtos */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">
                <th className="p-4">Produto / SKU</th>
                <th className="p-4">Categoria</th>
                {isAdmin && <th className="p-4">Preço Custo</th>}
                <th className="p-4">Preço Venda (Retalho)</th>
                {isAdmin && <th className="p-4">Lucro Previsto</th>}
                {isAdmin && <th className="p-4">Margem %</th>}
                <th className="p-4">Estoque Atual</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 4} className="p-8 text-center text-slate-500">
                    Nenhum produto cadastrado nesta categoria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLowStock = p.stock.current <= p.stock.minimum;
                  const isOutOfStock = p.stock.current <= 0;
                  const catInfo = categories.find((c) => c.id === p.category);
                  const catName = catInfo?.name || CATEGORY_LABELS[p.category]?.label || p.category;
                  const catBadge = catInfo?.badgeColor || CATEGORY_LABELS[p.category]?.badgeColor || 'bg-slate-100 text-slate-800 border border-slate-200';

                  const unitProfit = Math.max(0, p.price.sellingPrice - p.price.costPrice);
                  const totalProfitInStock = unitProfit * p.stock.current;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          SKU: {p.sku} • {UNIT_LABELS[p.unit]}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${catBadge}`}>
                          {catName}
                        </span>
                      </td>

                      {isAdmin && (
                        <td className="p-4 font-semibold text-slate-600">
                          {formatKz(p.price.costPrice)}
                        </td>
                      )}

                      <td className="p-4 font-black text-slate-900 text-sm">
                        {formatKz(p.price.sellingPrice)}
                        {p.price.wholesalePrice && (
                          <div className="text-[10px] text-amber-700 font-normal">
                            Grosso: {formatKz(p.price.wholesalePrice)} (&ge;{p.price.wholesaleMinQty})
                          </div>
                        )}
                      </td>

                      {isAdmin && (
                        <td className="p-4">
                          <div className="font-extrabold text-emerald-700 text-xs">
                            +{formatKz(unitProfit)} <span className="font-normal text-[10px] text-slate-500">/und</span>
                          </div>
                          <div className="text-[10px] text-emerald-600 font-semibold">
                            Total est.: +{formatKz(totalProfitInStock)}
                          </div>
                        </td>
                      )}

                      {isAdmin && (
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded-md font-extrabold text-[11px] ${
                              p.price.profitMargin >= 25
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            +{p.price.profitMargin}%
                          </span>
                        </td>
                      )}

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold text-sm ${
                              isOutOfStock
                                ? 'text-rose-600 font-extrabold'
                                : isLowStock
                                ? 'text-amber-600'
                                : 'text-slate-900'
                            }`}
                          >
                            {p.stock.current} {p.unit.split('_')[0]}
                          </span>

                          {isLowStock && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                              Alerta
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Entrada de Estoque Rápida */}
                          <button
                            onClick={() => {
                              setStockAdjustProduct(p);
                              setStockAddQty(10);
                            }}
                            className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Dar Entrada no Estoque"
                          >
                            <Plus className="w-4 h-4" />
                          </button>

                          {/* Alterar Preço (Admin) */}
                          {isAdmin && (
                            <button
                              onClick={() => openEditPriceModal(p)}
                              className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Editar Preço e Margem"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Eliminar Produto (Admin) */}
                          {isAdmin && (
                            <button
                              onClick={() => setProductToDelete(p)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Eliminar Produto"
                            >
                              <Trash2 className="w-4 h-4" />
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

      {/* MODAL 1: CADASTRAR NOVO PRODUTO */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden my-8">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Package className="w-5 h-5 text-red-500" />
                Cadastrar Novo Produto no Estoque
              </h3>
              <button onClick={() => setIsAddProductOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProductSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nome Completo do Produto *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Arroz Branco Tio Lucas (25 Kg)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Código SKU / Código de Barras
                  </label>
                  <input
                    type="text"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Categoria em Angola
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unidade de Medida
                  </label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value as UnitType)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold outline-none"
                  >
                    {(Object.keys(UNIT_LABELS) as UnitType[]).map((unit) => (
                      <option key={unit} value={unit}>
                        {UNIT_LABELS[unit]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Regime de IVA
                  </label>
                  <select
                    value={newIvaType}
                    onChange={(e) => setNewIvaType(e.target.value as IVAStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold outline-none"
                  >
                    {(Object.keys(IVA_LABELS) as IVAStatus[]).map((iva) => (
                      <option key={iva} value={iva}>
                        {IVA_LABELS[iva]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Preços */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 md:col-span-2 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Preço de Custo (KZ) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newCostPrice}
                      onChange={(e) => setNewCostPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-red-600 mb-1">
                      Preço de Venda Retalho (KZ) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newSellingPrice}
                      onChange={(e) => setNewSellingPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-red-300 rounded-xl text-sm font-black text-red-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Preço Grosso / Fardo (KZ)
                    </label>
                    <input
                      type="number"
                      value={newWholesalePrice}
                      onChange={(e) => setNewWholesalePrice(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Qtd Mínima Grosso (Unidades)
                    </label>
                    <input
                      type="number"
                      value={newWholesaleMinQty}
                      onChange={(e) => setNewWholesaleMinQty(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs outline-none"
                    />
                  </div>

                  {/* Cálculo em Tempo Real do Lucro Previsto */}
                  <div className="col-span-2 bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-emerald-900 block">Lucro Previsto por Unidade:</span>
                      <span className="text-emerald-700 font-extrabold text-sm">
                        +{formatKz(Math.max(0, newSellingPrice - newCostPrice))}
                      </span>
                      <span className="text-emerald-600 font-semibold text-[11px] ml-1.5">
                        ({calculateProfitMargin(newCostPrice, newSellingPrice)}% margem)
                      </span>
                    </div>
                    <div className="sm:text-right border-t sm:border-t-0 pt-1 sm:pt-0 border-emerald-200 w-full sm:w-auto">
                      <span className="font-bold text-emerald-900 block">Lucro Previsto no Lote ({newInitialStock || 0} und):</span>
                      <span className="text-emerald-800 font-black text-sm">
                        +{formatKz(Math.max(0, newSellingPrice - newCostPrice) * (newInitialStock || 0))}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estoque Inicial em Armazém
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newInitialStock}
                    onChange={(e) => setNewInitialStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estoque Mínimo de Alerta
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="flex-1 py-3 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Confirmar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDITAR PREÇO E MARGEM (ADMIN) */}
      {editingPriceProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                Alterar Preço e Margem de Lucro
              </h3>
              <button onClick={() => setEditingPriceProduct(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePriceSubmit} className="p-5 space-y-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-900">{editingPriceProduct.name}</div>
                <div className="text-[11px] text-slate-500">
                  Preço Atual: {formatKz(editingPriceProduct.price.sellingPrice)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Novo Preço de Custo (KZ)
                </label>
                <input
                  type="number"
                  min="1"
                  value={editCost}
                  onChange={(e) => setEditCost(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-red-600 mb-1">
                  Novo Preço de Venda Retalho (KZ)
                </label>
                <input
                  type="number"
                  min="1"
                  value={editSelling}
                  onChange={(e) => setEditSelling(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-red-300 rounded-xl text-lg font-black text-red-600 outline-none"
                />
              </div>

              {/* Cálculo dinâmico da margem de lucro % e valor previsto */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-emerald-950">Lucro Previsto p/ Unidade:</span>
                  <span className="font-black text-emerald-700 text-sm">
                    +{formatKz(Math.max(0, editSelling - editCost))}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-emerald-200">
                  <span className="font-semibold text-emerald-900">Margem de Lucro Estimada:</span>
                  <span className="font-extrabold text-emerald-700">
                    +{calculateProfitMargin(editCost, editSelling)}%
                  </span>
                </div>
                {editingPriceProduct && (
                  <div className="flex justify-between items-center pt-1 border-t border-emerald-200 text-[11px]">
                    <span className="font-semibold text-emerald-900">
                      Lucro Previsto no Estoque ({editingPriceProduct.stock.current} und):
                    </span>
                    <span className="font-black text-emerald-800">
                      +{formatKz(Math.max(0, editSelling - editCost) * editingPriceProduct.stock.current)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPriceProduct(null)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow"
                >
                  Atualizar Preço
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: AJUSTE / REABASTECIMENTO DE ESTOQUE */}
      {stockAdjustProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Entrada / Reabastecimento de Estoque</h3>
              <button onClick={() => setStockAdjustProduct(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStockSubmit} className="p-5 space-y-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-900">{stockAdjustProduct.name}</div>
                <div className="text-[11px] text-slate-500">
                  Estoque Atual: <strong className="text-slate-900">{stockAdjustProduct.stock.current} und</strong>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantidade a Adicionar
                </label>
                <input
                  type="number"
                  required
                  value={stockAddQty}
                  onChange={(e) => setStockAddQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-lg font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo / Observação
                </label>
                <input
                  type="text"
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStockAdjustProduct(null)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                >
                  Confirmar Entrada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CONFIRMAÇÃO DE ELIMINAÇÃO DE PRODUTO (ADMIN) */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-rose-200">
            <div className="bg-rose-600 text-white p-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-white" />
              <h3 className="font-bold text-sm">Eliminar Produto do Catálogo</h3>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-700 leading-relaxed">
                Tem certeza que deseja eliminar o produto{' '}
                <strong className="text-rose-600">{productToDelete.name}</strong>?
              </p>
              <p className="text-[11px] text-slate-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                Esta ação removerá o produto do catálogo de vendas e do estoque da loja.
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Eliminar Produto
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal de Gestão de Categorias (Admin) */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />
    </div>
  );
};
