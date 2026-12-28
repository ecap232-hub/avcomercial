import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { formatKz } from '../utils/formatters';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  TrendingUp,
  Users,
  DollarSign,
  ShoppingCart,
  Award,
  AlertTriangle,
  Calendar,
  CreditCard,
  Package,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { sales, sellers, products, categories, storeInfo, lowStockProducts } = useStore();
  const [dateRange, setDateRange] = useState<'7days' | '30days' | 'all'>('30days');

  // Filtragem de vendas por período selecionado
  const filteredSales = useMemo(() => {
    const active = sales.filter((s) => s.status === 'concluida');
    if (dateRange === 'all') return active;

    const now = new Date();
    const daysLimit = dateRange === '7days' ? 7 : 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - daysLimit);

    return active.filter((s) => new Date(s.date) >= cutoffDate);
  }, [sales, dateRange]);

  // --- KPI Metrics ---
  const totalRevenue = useMemo(() => {
    return filteredSales.reduce((acc, sale) => acc + sale.totalAmount, 0);
  }, [filteredSales]);

  const totalSalesCount = filteredSales.length;

  const averageTicket = useMemo(() => {
    return totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;
  }, [totalRevenue, totalSalesCount]);

  // Vendedor Destaque & Cálculo de Desempenho por Vendedor
  const sellerPerformanceData = useMemo(() => {
    const map = new Map<string, { id: string; name: string; revenue: number; count: number; commission: number }>();

    // Inicializar mapa de vendedores conhecidos
    sellers.forEach((seller) => {
      map.set(seller.id, {
        id: seller.id,
        name: seller.name,
        revenue: 0,
        count: 0,
        commission: 0,
      });
    });

    // Somar vendas filtradas
    filteredSales.forEach((sale) => {
      let item = map.get(sale.sellerId);
      if (!item) {
        item = {
          id: sale.sellerId,
          name: sale.sellerName || 'Outro',
          revenue: 0,
          count: 0,
          commission: 0,
        };
        map.set(sale.sellerId, item);
      }

      item.revenue += sale.totalAmount;
      item.count += 1;

      // Comissão do vendedor
      const sellerObj = sellers.find((s) => s.id === sale.sellerId);
      const rate = sellerObj ? sellerObj.commissionRate : 3; // padrão 3%
      item.commission += (sale.totalAmount * rate) / 100;
    });

    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [filteredSales, sellers]);

  // Vendedor Destaque
  const topSeller = sellerPerformanceData.length > 0 ? sellerPerformanceData[0] : null;

  // Total de Comissões Acumuladas
  const totalCommissions = useMemo(() => {
    return sellerPerformanceData.reduce((acc, curr) => acc + curr.commission, 0);
  }, [sellerPerformanceData]);

  // --- Volume de Vendas Diárias (Agrupado por data) ---
  const dailySalesData = useMemo(() => {
    const salesByDay = new Map<string, { dateFormatted: string; timestamp: number; total: number; count: number }>();

    filteredSales.forEach((sale) => {
      const dateObj = new Date(sale.date);
      if (isNaN(dateObj.getTime())) return;
      const dayKey = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
      const dateFormatted = `${String(dateObj.getDate()).padStart(2, '0')}/${String(
        dateObj.getMonth() + 1
      ).padStart(2, '0')}`;

      const existing = salesByDay.get(dayKey);
      if (existing) {
        existing.total += sale.totalAmount;
        existing.count += 1;
      } else {
        salesByDay.set(dayKey, {
          dateFormatted,
          timestamp: dateObj.getTime(),
          total: sale.totalAmount,
          count: 1,
        });
      }
    });

    // Ordenar por data cronológica
    return Array.from(salesByDay.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((item) => ({
        data: item.dateFormatted,
        'Volume (KZ)': item.total,
        'Qtd Vendas': item.count,
      }));
  }, [filteredSales]);

  // --- Distribuição por Forma de Pagamento ---
  const paymentMethodData = useMemo(() => {
    const counts: Record<string, number> = {
      dinheiro: 0,
      tpa_multicaixa: 0,
      multicaixa_express: 0,
      transferencia_bancaria: 0,
      misto: 0,
    };

    filteredSales.forEach((s) => {
      const method = s.paymentMethod || 'dinheiro';
      counts[method] = (counts[method] || 0) + s.totalAmount;
    });

    const labelsMap: Record<string, string> = {
      dinheiro: 'Dinheiro',
      tpa_multicaixa: 'TPA Multicaixa',
      multicaixa_express: 'MCX Express',
      transferencia_bancaria: 'Transferência',
      misto: 'Misto',
    };

    const colorsMap: Record<string, string> = {
      dinheiro: '#10B981', // Emerald
      tpa_multicaixa: '#3B82F6', // Blue
      multicaixa_express: '#F59E0B', // Amber
      transferencia_bancaria: '#8B5CF6', // Purple
      misto: '#64748B', // Slate
    };

    return Object.keys(counts)
      .filter((key) => counts[key] > 0)
      .map((key) => ({
        name: labelsMap[key] || key,
        value: counts[key],
        color: colorsMap[key] || '#94A3B8',
      }));
  }, [filteredSales]);

  // --- Vendas por Categoria de Produto ---
  const categoryRevenueData = useMemo(() => {
    const catMap = new Map<string, number>();

    filteredSales.forEach((sale) => {
      sale.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const catId = prod?.category || 'outros';
        const currentCatTotal = catMap.get(catId) || 0;
        catMap.set(catId, currentCatTotal + item.totalPrice);
      });
    });

    return Array.from(catMap.entries()).map(([catId, amount]) => {
      const foundCat = categories.find((c) => c.id === catId);
      return {
        name: foundCat?.name || catId,
        faturamento: amount,
      };
    }).sort((a, b) => b.faturamento - a.faturamento);
  }, [filteredSales, products, categories]);

  // Cores do gráfico de vendedores
  const SELLER_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-600/30 border border-red-500/50 text-red-300 font-bold text-[10px] rounded-full uppercase tracking-wider">
              Painel de Desempenho Comercial
            </span>
            <span className="text-xs text-slate-400 font-mono">• {storeInfo.name}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-red-500" />
            Dashboard de Vendas & Resultados
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Acompanhe o volume diário de faturamento em Kwanza (KZ), desempenho individual da equipe de vendas e métricas do seu comércio em Angola.
          </p>
        </div>

        {/* Filtros de Período */}
        <div className="relative z-10 flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-700 shrink-0">
          <Calendar className="w-4 h-4 text-slate-400 ml-2" />
          <button
            onClick={() => setDateRange('7days')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              dateRange === '7days'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Últimos 7 Dias
          </button>
          <button
            onClick={() => setDateRange('30days')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              dateRange === '30days'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Últimos 30 Dias
          </button>
          <button
            onClick={() => setDateRange('all')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              dateRange === 'all'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Todo o Período
          </button>
        </div>
      </div>

      {/* Grid de KPIs Principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Faturado */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Faturado
            </span>
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {formatKz(totalRevenue)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>{totalSalesCount} venda(s) realizada(s)</span>
            <span className="text-emerald-600 font-bold flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> Ativo
            </span>
          </div>
        </div>

        {/* KPI 2: Ticket Médio */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Ticket Médio / Venda
            </span>
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl border border-blue-200 dark:border-blue-800/60">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {formatKz(averageTicket)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Média calculada por recibo concluído
          </div>
        </div>

        {/* KPI 3: Vendedor Destaque */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Vendedor Destaque
            </span>
            <div className="p-2.5 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-200 dark:border-amber-800/60">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-lg font-black text-slate-900 dark:text-white truncate">
            {topSeller && topSeller.revenue > 0 ? topSeller.name : 'Sem registros'}
          </div>
          <div className="mt-2 text-xs text-amber-600 dark:text-amber-400 font-bold">
            {topSeller && topSeller.revenue > 0
              ? `${formatKz(topSeller.revenue)} (${topSeller.count} vendas)`
              : 'Nenhuma venda no período'}
          </div>
        </div>

        {/* KPI 4: Comissões Totais & Alerta Estoque */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Comissões da Equipe
            </span>
            <div className="p-2.5 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl border border-purple-200 dark:border-purple-800/60">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {formatKz(totalCommissions)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">{sellers.length} vendedor(es) cadastrado(s)</span>
            {lowStockProducts.length > 0 && (
              <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {lowStockProducts.length} em falta
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Seção Principal de Gráficos (Volume Diário & Desempenho Vendedores) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico 1: Volume de Vendas Diárias (Recharts AreaChart) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-red-600" />
                Volume de Vendas Diárias
              </h3>
              <p className="text-xs text-slate-500">
                Evolução do faturamento total em Kwanza por dia no período selecionado
              </p>
            </div>
            <div className="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
              {dailySalesData.length} dia(s) com vendas
            </div>
          </div>

          {dailySalesData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-slate-400 space-y-2">
              <ShoppingCart className="w-10 h-10 stroke-1 text-slate-300" />
              <p className="text-xs font-medium">Sem registro de vendas para este período.</p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySalesData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DC2626" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#DC2626" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                  <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => (val >= 1000000 ? `${(val / 1000000).toFixed(1)}M KZ` : val >= 1000 ? `${(val / 1000).toFixed(0)} mil KZ` : `${val} KZ`)}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        const qty = payload[0].payload['Qtd Vendas'];
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
                            <p className="font-bold text-slate-300">{label}</p>
                            <p className="text-emerald-400 font-extrabold text-sm">{formatKz(val)}</p>
                            <p className="text-slate-400">{qty} recibo(s) fechado(s)</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Volume (KZ)"
                    stroke="#DC2626"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorSales)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Gráfico 2: Desempenho por Vendedor (Recharts BarChart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Desempenho dos Vendedores
              </h3>
              <p className="text-xs text-slate-500">Total vendido por operador de caixa</p>
            </div>
          </div>

          {sellerPerformanceData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-slate-400 text-xs">
              Nenhum dado de vendedor.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sellerPerformanceData}
                  layout="vertical"
                  margin={{ top: 10, right: 10, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" opacity={0.5} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => (val >= 1000000 ? `${(val / 1000000).toFixed(1)}M KZ` : val >= 1000 ? `${(val / 1000).toFixed(0)} mil KZ` : `${val} KZ`)}
                  />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
                            <p className="font-bold text-white">{data.name}</p>
                            <p className="text-blue-400 font-bold">{formatKz(data.revenue)}</p>
                            <p className="text-slate-300">{data.count} venda(s)</p>
                            <p className="text-purple-300">Comissão: {formatKz(data.commission)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="revenue" name="Faturamento (KZ)" radius={[0, 8, 8, 0]}>
                    {sellerPerformanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={SELLER_COLORS[index % SELLER_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Linha 2 de Análises: Formas de Pagamento & Faturamento por Categoria */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gráfico 3: Distribuição por Forma de Pagamento */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                Vendas por Forma de Pagamento
              </h3>
              <p className="text-xs text-slate-500">Participação de Dinheiro, TPA Multicaixa, MCX e Transferência</p>
            </div>
          </div>

          {paymentMethodData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              Sem dados de pagamento no período.
            </div>
          ) : (
            <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="h-full w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {paymentMethodData.map((entry, index) => (
                        <Cell key={`cell-pay-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [formatKz(Number(val ?? 0)), 'Valor']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legenda Lateral */}
              <div className="w-full sm:w-1/2 space-y-2 text-xs">
                {paymentMethodData.map((item) => {
                  const percent = totalRevenue > 0 ? ((item.value / totalRevenue) * 100).toFixed(1) : '0';
                  return (
                    <div key={item.name} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="font-bold text-slate-700 dark:text-slate-200">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-slate-900 dark:text-white block">{formatKz(item.value)}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{percent}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Gráfico 4: Faturamento por Categoria de Produto */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-purple-600" />
                Faturamento por Categoria
              </h3>
              <p className="text-xs text-slate-500">Volume gerado em KZ por tipo de produto</p>
            </div>
          </div>

          {categoryRevenueData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              Nenhuma venda por categoria no período.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryRevenueData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => (val >= 1000000 ? `${(val / 1000000).toFixed(1)}M KZ` : val >= 1000 ? `${(val / 1000).toFixed(0)} mil KZ` : `${val} KZ`)}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
                            <p className="font-bold text-white">{data.name}</p>
                            <p className="text-purple-400 font-bold">{formatKz(data.faturamento)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="faturamento" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Tabela Detalhada de Desempenho de Vendedores */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Tabela de Vendas & Comissões Por Operador
            </h3>
            <p className="text-xs text-slate-500">
              Acompanhamento de vendas individuais e valor estimado de comissões
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                <th className="p-3 font-bold">Vendedor / Operador</th>
                <th className="p-3 font-bold text-center">N.º Vendas</th>
                <th className="p-3 font-bold text-right">Faturamento (KZ)</th>
                <th className="p-3 font-bold text-right">Taxa Comissão</th>
                <th className="p-3 font-bold text-right">Comissão Devida (KZ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sellerPerformanceData.map((seller) => {
                const sellerObj = sellers.find((s) => s.id === seller.id);
                const rate = sellerObj ? sellerObj.commissionRate : 3;

                return (
                  <tr key={seller.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center text-xs font-black">
                        {seller.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span>{seller.name}</span>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-700 dark:text-slate-300">
                      {seller.count}
                    </td>
                    <td className="p-3 text-right font-extrabold text-slate-900 dark:text-white">
                      {formatKz(seller.revenue)}
                    </td>
                    <td className="p-3 text-right text-slate-500 font-mono">
                      {rate}%
                    </td>
                    <td className="p-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {formatKz(seller.commission)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
