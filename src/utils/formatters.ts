import { ProductCategory, UnitType, PaymentMethodType, IVAStatus } from '../types/store';

/**
 * Formata valores para Kwanza Angolano (Kz)
 * Exemplo: 150000 -> "150.000,00 Kz"
 */
export function formatKz(amount: number, showDecimals = true): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '0,00 KZ';
  }
  const rounded = Math.round(amount * 100) / 100;
  const parts = rounded.toFixed(showDecimals ? 2 : 0).split('.');
  
  // Separador de milhar com ponto no formato angolano tradicional
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  if (!showDecimals) {
    return `${integerPart} KZ`;
  }
  return `${integerPart},${parts[1]} KZ`;
}

/**
 * Rótulos descritivos das categorias de produtos em Angola
 */
export const CATEGORY_LABELS: Record<ProductCategory, { label: string; icon: string; badgeColor: string }> = {
  recargas_electronicas: {
    label: 'Recargas Electrónicas',
    icon: 'Smartphone',
    badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-800',
  },
  roupas: {
    label: 'Roupas & Vestuário',
    icon: 'Shirt',
    badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800',
  },
  calcados: {
    label: 'Calçados',
    icon: 'Footprints',
    badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
  },
  eletrodomesticos: {
    label: 'Eletrodomésticos',
    icon: 'Tv',
    badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
  },
};

/**
 * Rótulos de Unidades Angolanas comuns
 */
export const UNIT_LABELS: Record<UnitType, string> = {
  unidade: 'Unidade (und)',
  kg: 'Quilograma (kg)',
  litro: 'Litro (L)',
  caixa: 'Caixa (cx)',
  fardo: 'Fardo / Pacote',
  saco_25kg: 'Saco 25 Kg',
  saco_50kg: 'Saco 50 Kg',
};

/**
 * Rótulos de métodos de pagamento angolanos
 */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethodType, { label: string; icon: string; badgeColor: string }> = {
  dinheiro: {
    label: 'Dinheiro (Numerário)',
    icon: 'Banknote',
    badgeColor: 'bg-emerald-100 text-emerald-800',
  },
  tpa_multicaixa: {
    label: 'TPA (Cartão Multicaixa)',
    icon: 'CreditCard',
    badgeColor: 'bg-blue-100 text-blue-800',
  },
  multicaixa_express: {
    label: 'Multicaixa Express (MCX)',
    icon: 'Smartphone',
    badgeColor: 'bg-orange-100 text-orange-800',
  },
  transferencia_bancaria: {
    label: 'Transferência Bancária',
    icon: 'Building2',
    badgeColor: 'bg-purple-100 text-purple-800',
  },
  misto: {
    label: 'Pagamento Misto',
    icon: 'Split',
    badgeColor: 'bg-gray-100 text-gray-800',
  },
};

export const IVA_LABELS: Record<IVAStatus, string> = {
  isento_cesta_basica: 'Isento (0% - Cesta Básica)',
  iva_14: 'IVA 14% (Regime Geral)',
};

/**
 * Formatação de Data / Hora Angola
 */
export function formatAngolanDate(isoDateString: string): string {
  try {
    const date = new Date(isoDateString);
    return date.toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return isoDateString;
  }
}

export function formatAngolanDateTime(isoDateString: string): string {
  try {
    const date = new Date(isoDateString);
    return date.toLocaleString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoDateString;
  }
}

/**
 * Calcula a margem de lucro % a partir do custo e preço de venda
 */
export function calculateProfitMargin(costPrice: number, sellingPrice: number): number {
  if (costPrice <= 0 || sellingPrice <= 0) return 0;
  const profit = sellingPrice - costPrice;
  return Math.round((profit / costPrice) * 1000) / 10;
}
