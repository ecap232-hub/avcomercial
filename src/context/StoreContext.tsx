import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Seller,
  Sale,
  StockMovement,
  StoreInfo,
  SaleItem,
  PaymentMethodType,
  PaymentSplit,
  ProductPrice,
  CategoryItem,
} from '../types/store';
import {
  INITIAL_PRODUCTS,
  INITIAL_SELLERS,
  INITIAL_SALES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_STORE_INFO,
  INITIAL_CATEGORIES,
} from '../data/mockData';
import { calculateProfitMargin } from '../utils/formatters';

interface CartItem extends SaleItem {
  stockCurrent: number;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

interface StoreContextType {
  // Config & Sessão
  storeInfo: StoreInfo;
  updateStoreInfo: (info: StoreInfo) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isAuthenticated: boolean;
  login: (sellerId: string, pinCode: string) => boolean;
  logout: () => void;
  currentSeller: Seller | null;
  setCurrentSeller: (seller: Seller | null) => void;
  sellers: Seller[];
  
  // Ações do Administrador - Vendedores
  addSeller: (sellerData: Omit<Seller, 'id' | 'createdAt' | 'totalSalesCount' | 'totalSalesAmount'>) => boolean;
  updateSeller: (sellerId: string, updatedFields: Partial<Seller>) => boolean;
  deleteSeller: (sellerId: string) => boolean;
  
  // Ações do Administrador - Categorias
  categories: CategoryItem[];
  addCategory: (name: string) => boolean;
  removeCategory: (categoryId: string) => boolean;

  // Ações do Administrador - Produtos e Preços
  products: Product[];
  addProduct: (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProductPrice: (productId: string, newPrice: Partial<ProductPrice>) => void;
  updateProductStock: (productId: string, qtyToAdd: number, reason: string, unitCost?: number) => void;
  deleteProduct: (productId: string) => boolean;
  
  // Movimentos de Estoque e Vendas
  stockMovements: StockMovement[];
  sales: Sale[];
  cancelSale: (saleId: string) => boolean;
  clearSalesHistory: () => void;
  clearStockMovementsHistory: () => void;
  
  // Carrinho / Ponto de Venda (PDV)
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateCartItemQty: (productId: string, quantity: number) => void;
  updateCartItemDiscount: (productId: string, discountAmount: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeSale: (
    paymentMethod: PaymentMethodType,
    paymentDetails: PaymentSplit[],
    discount: number,
    amountReceived: number,
    customerName?: string,
    customerNif?: string
  ) => Sale | null;

  // Notificações
  notifications: Notification[];
  addNotification: (type: Notification['type'], message: string) => void;
  removeNotification: (id: string) => void;

  // Auxiliares
  lowStockProducts: Product[];
  resetDataToDefaults: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PRODUCTS = 'kwanzagest_products_v1';
const LOCAL_STORAGE_KEY_CATEGORIES = 'kwanzagest_categories_v1';
const LOCAL_STORAGE_KEY_SELLERS = 'kwanzagest_sellers_v1';
const LOCAL_STORAGE_KEY_SALES = 'kwanzagest_sales_v1';
const LOCAL_STORAGE_KEY_MOVEMENTS = 'kwanzagest_movements_v1';
const LOCAL_STORAGE_KEY_STORE = 'kwanzagest_storeinfo_v1';

function safeLoadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      return fallback;
    }
    if (parsed === null || parsed === undefined) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Inicialização do estado local persistente
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() =>
    safeLoadFromStorage<StoreInfo>(LOCAL_STORAGE_KEY_STORE, INITIAL_STORE_INFO)
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('kwanzagest_theme_v1');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  useEffect(() => {
    localStorage.setItem('kwanzagest_theme_v1', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    addNotification('info', `Modo de visualização alterado.`);
  };

  const [sellers, setSellers] = useState<Seller[]>(() =>
    safeLoadFromStorage<Seller[]>(LOCAL_STORAGE_KEY_SELLERS, INITIAL_SELLERS)
  );

  const [currentSeller, setCurrentSeller] = useState<Seller | null>(() => {
    // Por padrão o admin é o usuário ativo na inicialização
    return sellers.find((s) => s.role === 'administrador') || sellers[0] || null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const login = (sellerId: string, pinCode: string): boolean => {
    const seller = sellers.find((s) => s.id === sellerId && s.isActive);
    if (!seller) {
      addNotification('error', 'Utilizador não encontrado ou inativo.');
      return false;
    }

    if (seller.pinCode === pinCode) {
      setCurrentSeller(seller);
      setIsAuthenticated(true);
      addNotification('success', `Sessão iniciada com sucesso. Bem-vindo(a), ${seller.name}!`);
      return true;
    } else {
      addNotification('error', 'PIN de acesso incorreto. Tente novamente.');
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    addNotification('info', 'Sessão encerrada com sucesso.');
  };

  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    safeLoadFromStorage<CategoryItem[]>(LOCAL_STORAGE_KEY_CATEGORIES, INITIAL_CATEGORIES)
  );

  const [products, setProducts] = useState<Product[]>(() =>
    safeLoadFromStorage<Product[]>(LOCAL_STORAGE_KEY_PRODUCTS, INITIAL_PRODUCTS)
  );

  const [sales, setSales] = useState<Sale[]>(() =>
    safeLoadFromStorage<Sale[]>(LOCAL_STORAGE_KEY_SALES, INITIAL_SALES)
  );

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    safeLoadFromStorage<StockMovement[]>(LOCAL_STORAGE_KEY_MOVEMENTS, INITIAL_STOCK_MOVEMENTS)
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Persistência em LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SELLERS, JSON.stringify(sellers));
  }, [sellers]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_MOVEMENTS, JSON.stringify(stockMovements));
  }, [stockMovements]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_STORE, JSON.stringify(storeInfo));
  }, [storeInfo]);

  // Notificações toast inteligentes
  const addNotification = (type: Notification['type'], message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setNotifications((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeNotification(id);
    }, 4000);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // --- Ações para Vendedores (Administrador) ---
  const addSeller = (sellerData: Omit<Seller, 'id' | 'createdAt' | 'totalSalesCount' | 'totalSalesAmount'>) => {
    // Validar se número de B.I. ou telefone já existe
    const existsBi = sellers.some((s) => s.biNumber.trim() === sellerData.biNumber.trim());
    if (existsBi) {
      addNotification('error', `Já existe um vendedor cadastrado com o B.I. ${sellerData.biNumber}`);
      return false;
    }

    const newSeller: Seller = {
      ...sellerData,
      id: `sel_${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalSalesCount: 0,
      totalSalesAmount: 0,
      isActive: true,
    };

    setSellers((prev) => [...prev, newSeller]);
    addNotification('success', `Vendedor(a) "${newSeller.name}" cadastrado(a) com sucesso!`);
    return true;
  };

  const updateSeller = (sellerId: string, updatedFields: Partial<Seller>): boolean => {
    const existingSeller = sellers.find((s) => s.id === sellerId);
    if (!existingSeller) {
      addNotification('error', 'Utilizador não encontrado.');
      return false;
    }

    if (updatedFields.biNumber && updatedFields.biNumber.trim() !== existingSeller.biNumber.trim()) {
      const duplicateBi = sellers.some(
        (s) => s.id !== sellerId && s.biNumber.trim().toUpperCase() === updatedFields.biNumber?.trim().toUpperCase()
      );
      if (duplicateBi) {
        addNotification('error', `Já existe outro utilizador cadastrado com o B.I. ${updatedFields.biNumber}`);
        return false;
      }
    }

    const isAdmin = currentSeller?.role === 'administrador';
    const sanitizedFields: Partial<Seller> = isAdmin
      ? updatedFields
      : {
          ...updatedFields,
          pinCode: existingSeller.pinCode,
          role: existingSeller.role,
          commissionRate: existingSeller.commissionRate,
        };

    setSellers((prev) =>
      prev.map((s) => (s.id === sellerId ? { ...s, ...sanitizedFields } : s))
    );

    if (currentSeller?.id === sellerId) {
      setCurrentSeller((prev) => (prev ? { ...prev, ...sanitizedFields } : null));
    }

    addNotification('success', 'Os seus dados foram atualizados com sucesso!');
    return true;
  };

  const deleteSeller = (sellerId: string) => {
    const sellerToDelete = sellers.find((s) => s.id === sellerId);
    if (!sellerToDelete) return false;

    // Impedir apagar o próprio admin logado se for o único
    if (sellerToDelete.role === 'administrador') {
      const adminCount = sellers.filter((s) => s.role === 'administrador').length;
      if (adminCount <= 1) {
        addNotification('error', 'Não é possível eliminar o único Administrador do sistema.');
        return false;
      }
    }

    setSellers((prev) => prev.filter((s) => s.id !== sellerId));
    
    // Se o vendedor logado for eliminado, volta ao primeiro admin disponível
    if (currentSeller?.id === sellerId) {
      const remainingAdmin = sellers.find((s) => s.id !== sellerId && s.role === 'administrador');
      setCurrentSeller(remainingAdmin || null);
    }

    addNotification('success', `Vendedor(a) "${sellerToDelete.name}" foi eliminado(a) do sistema.`);
    return true;
  };

  // --- Ações para Categorias (Administrador) ---
  const addCategory = (name: string): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;

    const slugId = trimmed
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_');

    const categoryId = slugId || `cat_${Date.now()}`;

    if (categories.some((c) => c.id === categoryId || c.name.toLowerCase() === trimmed.toLowerCase())) {
      addNotification('warning', 'Já existe uma categoria com este nome.');
      return false;
    }

    const badgeColors = [
      'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-800',
      'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800',
      'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800',
      'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800',
      'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800',
    ];
    const randomBadge = badgeColors[categories.length % badgeColors.length];

    const newCat: CategoryItem = {
      id: categoryId,
      name: trimmed,
      badgeColor: randomBadge,
    };

    setCategories((prev) => [...prev, newCat]);
    addNotification('success', `Nova categoria "${trimmed}" adicionada com sucesso!`);
    return true;
  };

  const removeCategory = (categoryId: string): boolean => {
    const productsInCat = products.filter((p) => p.category === categoryId);
    if (productsInCat.length > 0) {
      addNotification(
        'error',
        `Não é possível apagar esta categoria pois existem ${productsInCat.length} produto(s) associado(s) a ela.`
      );
      return false;
    }

    const catToDelete = categories.find((c) => c.id === categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    addNotification('info', `Categoria "${catToDelete?.name || categoryId}" removida.`);
    return true;
  };

  // --- Ações para Produtos e Preços (Administrador) ---
  const addProduct = (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    
    // Cálculo automático da margem de lucro se não vier informada
    const cost = productData.price.costPrice;
    const selling = productData.price.sellingPrice;
    const profitMargin = calculateProfitMargin(cost, selling);

    const newProduct: Product = {
      ...productData,
      id: `prod_${Date.now()}`,
      price: {
        ...productData.price,
        profitMargin: profitMargin || productData.price.profitMargin,
      },
      createdAt: now,
      updatedAt: now,
    };

    setProducts((prev) => [newProduct, ...prev]);

    // Registrar o movimento de estoque inicial se houver
    if (newProduct.stock.current > 0) {
      const movement: StockMovement = {
        id: `mov_${Date.now()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        type: 'entrada_fornecedor',
        quantity: newProduct.stock.current,
        previousStock: 0,
        newStock: newProduct.stock.current,
        unitCost: newProduct.price.costPrice,
        totalCost: newProduct.price.costPrice * newProduct.stock.current,
        reason: 'Cadastro Inicial de Produto no Sistema',
        performedBy: currentSeller ? currentSeller.name : 'Administrador',
        date: now,
      };
      setStockMovements((prev) => [movement, ...prev]);
    }

    addNotification('success', `Produto "${newProduct.name}" cadastrado com sucesso!`);
  };

  const updateProductPrice = (productId: string, newPrice: Partial<ProductPrice>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const updatedPriceObj: ProductPrice = {
            ...p.price,
            ...newPrice,
          };
          
          // Recalcular a margem de lucro percentual
          updatedPriceObj.profitMargin = calculateProfitMargin(
            updatedPriceObj.costPrice,
            updatedPriceObj.sellingPrice
          );

          return {
            ...p,
            price: updatedPriceObj,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );
    addNotification('success', 'Preço do produto atualizado com sucesso!');
  };

  const updateProductStock = (productId: string, qtyToAdd: number, reason: string, unitCost?: number) => {
    const productTarget = products.find((p) => p.id === productId);
    if (!productTarget) {
      addNotification('error', 'Produto não encontrado.');
      return;
    }

    const safeQtyToAdd = Number.isFinite(qtyToAdd) ? qtyToAdd : 0;
    const now = new Date().toISOString();
    const prevQty = productTarget.stock.current;
    const newQty = Math.max(0, prevQty + safeQtyToAdd);
    const cost = unitCost ?? productTarget.price.costPrice;

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              stock: {
                ...p.stock,
                current: newQty,
              },
              updatedAt: now,
            }
          : p
      )
    );

    const movement: StockMovement = {
      id: `mov_${Date.now()}`,
      productId,
      productName: productTarget.name,
      type: safeQtyToAdd >= 0 ? 'entrada_fornecedor' : 'ajuste_manual',
      quantity: Math.abs(safeQtyToAdd),
      previousStock: prevQty,
      newStock: newQty,
      unitCost: cost,
      totalCost: cost * Math.abs(safeQtyToAdd),
      reason: reason || (safeQtyToAdd >= 0 ? 'Entrada / Reabastecimento' : 'Ajuste de estoque'),
      performedBy: currentSeller ? currentSeller.name : 'Administrador',
      date: now,
    };

    setStockMovements((prev) => [movement, ...prev]);
    const sign = safeQtyToAdd >= 0 ? '+' : '';
    addNotification('success', `Estoque de "${productTarget.name}" atualizado (${sign}${safeQtyToAdd}).`);
  };

  const deleteProduct = (productId: string) => {
    const productToDelete = products.find((p) => p.id === productId);
    if (!productToDelete) return false;

    setProducts((prev) => prev.filter((p) => p.id !== productId));
    // Remover do carrinho se estivesse adicionado
    setCart((prev) => prev.filter((item) => item.productId !== productId));

    addNotification('warning', `Produto "${productToDelete.name}" foi eliminado do catálogo.`);
    return true;
  };

  // --- Carrinho e PDV ---
  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock.current <= 0) {
      addNotification('error', `Produto "${product.name}" sem estoque disponível!`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > product.stock.current) {
          addNotification('warning', `Quantidade máxima em estoque atingida (${product.stock.current} und).`);
          return prev;
        }

        const isWholesale = Boolean(
          product.price.wholesalePrice &&
          product.price.wholesaleMinQty &&
          newQty >= product.price.wholesaleMinQty
        );

        const unitPrice = isWholesale ? product.price.wholesalePrice! : product.price.sellingPrice;
        const grossTotal = unitPrice * newQty;
        const itemDiscount = Math.min(existing.itemDiscount || 0, grossTotal);
        const totalPrice = Math.max(0, grossTotal - itemDiscount);
        const ivaAmount = product.price.ivaType === 'iva_14' ? totalPrice - totalPrice / 1.14 : 0;

        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: newQty,
                unitPrice,
                itemDiscount,
                totalPrice,
                appliedWholesale: isWholesale,
                ivaAmount,
              }
            : item
        );
      } else {
        if (quantity > product.stock.current) {
          addNotification('warning', `Quantidade excede estoque atual (${product.stock.current}).`);
          return prev;
        }

        const isWholesale = Boolean(
          product.price.wholesalePrice &&
          product.price.wholesaleMinQty &&
          quantity >= product.price.wholesaleMinQty
        );

        const unitPrice = isWholesale ? product.price.wholesalePrice! : product.price.sellingPrice;
        const totalPrice = unitPrice * quantity;
        const ivaAmount = product.price.ivaType === 'iva_14' ? totalPrice - totalPrice / 1.14 : 0;

        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            unitPrice,
            quantity,
            unit: product.unit,
            itemDiscount: 0,
            totalPrice,
            appliedWholesale: isWholesale,
            ivaAmount,
            stockCurrent: product.stock.current,
          },
        ];
      }
    });

    addNotification('info', `Adicionado: ${product.name}`);
  };

  const updateCartItemQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const productObj = products.find((p) => p.id === productId);
    if (!productObj) return;

    if (quantity > productObj.stock.current) {
      addNotification('warning', `Estoque insuficiente! Apenas ${productObj.stock.current} unidades disponíveis.`);
      return;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          const isWholesale = Boolean(
            productObj.price.wholesalePrice &&
            productObj.price.wholesaleMinQty &&
            quantity >= productObj.price.wholesaleMinQty
          );
          const unitPrice = isWholesale ? productObj.price.wholesalePrice! : productObj.price.sellingPrice;
          const grossTotal = unitPrice * quantity;
          const itemDiscount = Math.min(item.itemDiscount || 0, grossTotal);
          const totalPrice = Math.max(0, grossTotal - itemDiscount);
          const ivaAmount = productObj.price.ivaType === 'iva_14' ? totalPrice - totalPrice / 1.14 : 0;

          return {
            ...item,
            quantity,
            unitPrice,
            itemDiscount,
            totalPrice,
            appliedWholesale: isWholesale,
            ivaAmount,
          };
        }
        return item;
      })
    );
  };

  const updateCartItemDiscount = (productId: string, discountAmount: number) => {
    const safeDiscount = Math.max(0, discountAmount || 0);

    setCart((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          const productObj = products.find((p) => p.id === productId);
          const grossTotal = item.unitPrice * item.quantity;
          const boundedDiscount = Math.min(safeDiscount, grossTotal);
          const totalPrice = Math.max(0, grossTotal - boundedDiscount);

          const ivaAmount =
            productObj?.price.ivaType === 'iva_14' ? totalPrice - totalPrice / 1.14 : 0;

          return {
            ...item,
            itemDiscount: boundedDiscount,
            totalPrice,
            ivaAmount,
          };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Finalizar a venda no PDV
  const completeSale = (
    paymentMethod: PaymentMethodType,
    paymentDetails: PaymentSplit[],
    discount: number,
    amountReceived: number,
    customerName = 'Consumidor Final',
    customerNif = '999999999'
  ): Sale | null => {
    if (cart.length === 0) {
      addNotification('error', 'O carrinho está vazio.');
      return null;
    }

    if (!currentSeller) {
      addNotification('error', 'Selecione um vendedor / operador de caixa ativo.');
      return null;
    }

    const subtotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);
    const ivaTotal = cart.reduce((acc, item) => acc + item.ivaAmount, 0);
    const safeDiscount = Math.max(0, Math.min(Number.isFinite(discount) ? discount : 0, subtotal));
    const totalAmount = Math.max(0, subtotal - safeDiscount);
    const safeReceived = Number.isFinite(amountReceived) ? amountReceived : totalAmount;
    const changeAmount = paymentMethod === 'dinheiro' ? Math.max(0, safeReceived - totalAmount) : 0;

    const maxReceiptIndex = sales.reduce((max, s) => {
      const match = s.receiptNumber.match(/\/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return num > max ? num : max;
    }, 0);
    const receiptNum = `FT-2026/${(maxReceiptIndex + 1).toString().padStart(4, '0')}`;
    const now = new Date().toISOString();

    const newSale: Sale = {
      id: `sale_${Date.now()}`,
      receiptNumber: receiptNum,
      sellerId: currentSeller.id,
      sellerName: currentSeller.name,
      items: cart.map(({ stockCurrent, ...rest }) => rest),
      subtotal,
      discount: safeDiscount,
      ivaTotal,
      totalAmount,
      paymentMethod,
      paymentDetails,
      amountReceived: safeReceived,
      changeAmount,
      customerName,
      customerNif,
      status: 'concluida',
      date: now,
    };

    // 1. Atualizar Estoque dos produtos vendidos
    const updatedMovements: StockMovement[] = [];
    setProducts((prev) =>
      prev.map((prod) => {
        const cartItem = cart.find((c) => c.productId === prod.id);
        if (cartItem) {
          const prevStock = prod.stock.current;
          const newStock = Math.max(0, prevStock - cartItem.quantity);

          updatedMovements.push({
            id: `mov_${Date.now()}_${prod.id}`,
            productId: prod.id,
            productName: prod.name,
            type: 'venda',
            quantity: cartItem.quantity,
            previousStock: prevStock,
            newStock,
            reason: `Venda Recibo N.º ${receiptNum}`,
            performedBy: currentSeller.name,
            date: now,
          });

          return {
            ...prod,
            stock: {
              ...prod.stock,
              current: newStock,
            },
            updatedAt: now,
          };
        }
        return prod;
      })
    );

    // 2. Registrar movimentações no histórico
    setStockMovements((prev) => [...updatedMovements, ...prev]);

    // 3. Adicionar Venda ao Histórico
    setSales((prev) => [newSale, ...prev]);

    // 4. Atualizar totais de comissão e vendas do Vendedor
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id === currentSeller.id) {
          return {
            ...s,
            totalSalesCount: s.totalSalesCount + 1,
            totalSalesAmount: s.totalSalesAmount + totalAmount,
          };
        }
        return s;
      })
    );
    setCurrentSeller((prev) =>
      prev
        ? {
            ...prev,
            totalSalesCount: prev.totalSalesCount + 1,
            totalSalesAmount: prev.totalSalesAmount + totalAmount,
          }
        : null
    );

    // Limpar carrinho
    setCart([]);
    addNotification('success', `Venda ${receiptNum} concluída com sucesso!`);
    return newSale;
  };

  const cancelSale = (saleId: string) => {
    const saleToCancel = sales.find((s) => s.id === saleId);
    if (!saleToCancel || saleToCancel.status === 'cancelada') {
      addNotification('error', 'Venda não encontrada ou já cancelada.');
      return false;
    }

    const now = new Date().toISOString();

    // Recompor Estoque dos produtos
    setProducts((prev) =>
      prev.map((prod) => {
        const item = saleToCancel.items.find((i) => i.productId === prod.id);
        if (item) {
          return {
            ...prod,
            stock: {
              ...prod.stock,
              current: prod.stock.current + item.quantity,
            },
            updatedAt: now,
          };
        }
        return prod;
      })
    );

    // Marcar venda como cancelada
    setSales((prev) =>
      prev.map((s) => (s.id === saleId ? { ...s, status: 'cancelada' } : s))
    );

    // Registrar devolução de estoque com valores reais antes/depois
    const devMovements: StockMovement[] = saleToCancel.items.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const prevStock = prod ? prod.stock.current : 0;
      return {
        id: `mov_cancel_${Date.now()}_${item.productId}`,
        productId: item.productId,
        productName: item.productName,
        type: 'devolucao',
        quantity: item.quantity,
        previousStock: prevStock,
        newStock: prevStock + item.quantity,
        reason: `Cancelamento de Venda ${saleToCancel.receiptNumber}`,
        performedBy: currentSeller ? currentSeller.name : 'Administrador',
        date: now,
      };
    });

    // Atualizar totais do vendedor correspondente
    setSellers((prev) =>
      prev.map((s) =>
        s.id === saleToCancel.sellerId
          ? {
              ...s,
              totalSalesCount: Math.max(0, s.totalSalesCount - 1),
              totalSalesAmount: Math.max(0, s.totalSalesAmount - saleToCancel.totalAmount),
            }
          : s
      )
    );
    if (currentSeller?.id === saleToCancel.sellerId) {
      setCurrentSeller((prev) =>
        prev
          ? {
              ...prev,
              totalSalesCount: Math.max(0, prev.totalSalesCount - 1),
              totalSalesAmount: Math.max(0, prev.totalSalesAmount - saleToCancel.totalAmount),
            }
          : null
      );
    }

    setStockMovements((prev) => [...devMovements, ...prev]);
    addNotification('warning', `Venda ${saleToCancel.receiptNumber} cancelada e estoque estornado.`);
    return true;
  };

  const clearSalesHistory = () => {
    setSales([]);
    localStorage.setItem(LOCAL_STORAGE_KEY_SALES, JSON.stringify([]));
    addNotification('info', 'Histórico de vendas e recibos limpo com sucesso.');
  };

  const clearStockMovementsHistory = () => {
    setStockMovements([]);
    localStorage.setItem(LOCAL_STORAGE_KEY_MOVEMENTS, JSON.stringify([]));
    addNotification('info', 'Histórico de saídas e movimentação de estoque limpo com sucesso.');
  };

  const updateStoreInfo = (info: StoreInfo) => {
    setStoreInfo(info);
    addNotification('success', 'Informações da loja atualizadas!');
  };

  // Restaurar Dados de Exemplo Padrão
  const resetDataToDefaults = () => {
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setSellers(INITIAL_SELLERS);
    setSales(INITIAL_SALES);
    setStockMovements(INITIAL_STOCK_MOVEMENTS);
    setStoreInfo(INITIAL_STORE_INFO);
    setCurrentSeller(INITIAL_SELLERS[0]);
    setCart([]);
    addNotification('info', 'Dados do sistema restaurados para os padrões iniciais.');
  };

  // Produtos com Estoque em Ruptura / Crítico
  const lowStockProducts = products.filter((p) => p.stock.current <= p.stock.minimum);

  return (
    <StoreContext.Provider
      value={{
        storeInfo,
        updateStoreInfo,
        theme,
        toggleTheme,
        isAuthenticated,
        login,
        logout,
        currentSeller,
        setCurrentSeller,
        sellers,
        addSeller,
        updateSeller,
        deleteSeller,
        categories,
        addCategory,
        removeCategory,
        products,
        addProduct,
        updateProductPrice,
        updateProductStock,
        deleteProduct,
        stockMovements,
        sales,
        cancelSale,
        clearSalesHistory,
        clearStockMovementsHistory,
        cart,
        addToCart,
        updateCartItemQty,
        updateCartItemDiscount,
        removeFromCart,
        clearCart,
        completeSale,
        notifications,
        addNotification,
        removeNotification,
        lowStockProducts,
        resetDataToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore deve ser usado dentro de um StoreProvider');
  }
  return context;
};
