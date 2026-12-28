export type ProductCategory = string;

export interface CategoryItem {
  id: string;
  name: string;
  badgeColor?: string;
}

export type UnitType =
  | 'unidade'
  | 'kg'
  | 'litro'
  | 'caixa'
  | 'fardo'
  | 'saco_25kg'
  | 'saco_50kg';

export type IVAStatus = 'isento_cesta_basica' | 'iva_14';

export interface ProductPrice {
  costPrice: number;       // Preço de custo em Kwanza (Kz)
  sellingPrice: number;    // Preço de venda a retalho em Kz
  wholesalePrice?: number; // Preço para venda por grosso / fardo / caixa
  wholesaleMinQty?: number;// Quantidade mínima para preço de atacado
  profitMargin: number;    // Margem de lucro percentual (%)
  ivaType: IVAStatus;
}

export interface Product {
  id: string;
  name: string;
  sku: string;             // Código de referência / Código de barras
  category: ProductCategory;
  unit: UnitType;
  price: ProductPrice;
  stock: {
    current: number;       // Quantidade atual em loja/armazém
    minimum: number;       // Quantidade mínima para alerta de ruptura
    maximum?: number;
  };
  supplier?: string;
  location?: string;       // Ex: "Prateleira 3, Corredor B"
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SellerRole = 'administrador' | 'vendedor';

export interface Seller {
  id: string;
  name: string;
  biNumber: string;        // Bilhete de Identidade Angolano ex: 001234567LA042
  phone: string;           // Telefone Angolano ex: 923 000 000
  pinCode: string;         // PIN de 4 dígitos para acesso no POS
  role: SellerRole;
  shift: 'manha' | 'tarde' | 'integral';
  commissionRate: number;  // Percentual de comissão sobre vendas (ex: 1% ou 2%)
  isActive: boolean;
  totalSalesCount: number;
  totalSalesAmount: number;// Valor total vendido em Kz
  createdAt: string;
}

export type StockMovementType = 'entrada_fornecedor' | 'venda' | 'quebra_perda' | 'ajuste_manual' | 'devolucao';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  unitCost?: number;
  totalCost?: number;
  reason?: string;
  performedBy: string;     // Nome do vendedor ou admin
  date: string;            // ISO Date string
}

export type PaymentMethodType = 'dinheiro' | 'tpa_multicaixa' | 'multicaixa_express' | 'transferencia_bancaria' | 'misto';

export type AngolanBank = 'BAI' | 'BFA' | 'BIC' | 'SOL' | 'ATLANTICO' | 'BCI' | 'KEVE' | 'OUTRO';

export interface PaymentSplit {
  method: PaymentMethodType;
  amount: number;
  bank?: AngolanBank;
  reference?: string; // N.º de transação TPA ou telemóvel MCX Express
}

export interface SaleItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  unit: UnitType;
  itemDiscount?: number; // Desconto em KZ aplicado especificamente a este item/produto
  totalPrice: number;
  appliedWholesale: boolean;
  ivaAmount: number;
}

export interface Sale {
  id: string;
  receiptNumber: string;   // Ex: FT-2026/0001
  sellerId: string;
  sellerName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  ivaTotal: number;
  totalAmount: number;     // Valor total a pagar em Kz
  paymentMethod: PaymentMethodType;
  paymentDetails: PaymentSplit[];
  amountReceived?: number; // Para cálculo do troco em numerário
  changeAmount?: number;   // Troco em Kz
  customerName?: string;
  customerNif?: string;
  status: 'concluida' | 'cancelada';
  date: string;
}

export interface StoreInfo {
  name: string;
  nif: string;
  address: string;
  phone: string;
  city: string; // Ex: "Luanda - Angola"
}
