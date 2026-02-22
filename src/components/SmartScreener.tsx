'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { Search, Filter, ArrowUp, ArrowDown, PieChart, Activity, TrendingUp, DollarSign, Star, Zap, ChevronRight, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useRouter } from 'next/navigation';
import { DeepAnalysisModal } from '@/components/DeepAnalysisModal';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface ScreenedStock {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  pe: number;
  pb: number;
  marketCap: number;
  reason: string;
  rating: number;
}

export function SmartScreener() {
  const router = useRouter();
  const [activeStrategy, setActiveStrategy] = useState('growth');
  const [selectedStock, setSelectedStock] = useState<{code: string, name: string} | null>(null);

  const { data: stocks, isLoading } = useSWR<ScreenedStock[]>(
    `/api/stock/screener?strategy=${activeStrategy}`,
    fetcher,
    { refreshInterval: 10000 }
  );

  const strategies = [
    { id: 'growth', label: '高成长潜力', desc: '净利润增速 > 30%，PEG < 1', icon: TrendingUp, color: 'text-red-400' },
    { id: 'value', label: '低估值蓝筹', desc: 'PE < 15，股息率 > 3%', icon: DollarSign, color: 'text-blue-400' },
    { id: 'technical', label: '技术面突破', desc: '放量突破年线，均线多头', icon: Activity, color: 'text-yellow-400' },
    { id: 'institutional', label: '机构潜伏', desc: '主力资金连续流入，持仓集中', icon: Star, color: 'text-purple-400' },
  ];

  return (
    <div className="bg-[#1E293B] rounded-xl border border-gray-700 overflow-hidden shadow-lg">
      {/* Header */}
      <div className="p-6 border-b border-gray-700 bg-gradient-to-r from-[#1E293B] to-[#0F172A]">
        <div className="flex items-center gap-3 mb-2">
            <div className="bg-[#D4AF37]/10 p-2 rounded-lg border border-[#D4AF37]/20">
                <Filter className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-gray-100">32角色·智能选股器</h2>
                <p className="text-xs text-gray-500">基于全维度投研矩阵的实时策略筛选</p>
            </div>
        </div>
      </div>

      {/* Strategy Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-700">
        {strategies.map((s) => (
            <button
                key={s.id}
                onClick={() => setActiveStrategy(s.id)}
                className={cn(
                    "p-4 text-left transition-all border-r border-gray-700 last:border-r-0 hover:bg-gray-800/50 relative group",
                    activeStrategy === s.id ? "bg-gray-800/80" : "bg-[#1E293B]"
                )}
            >
                <div className="flex items-center justify-between mb-2">
                    <div className={cn("p-1.5 rounded bg-gray-900 border border-gray-700 group-hover:border-gray-500 transition-colors", s.color)}>
                        <s.icon className="w-4 h-4" />
                    </div>
                    {activeStrategy === s.id && (
                        <div className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></div>
                    )}
                </div>
                <div className={cn("font-bold text-sm mb-1", activeStrategy === s.id ? "text-[#D4AF37]" : "text-gray-300")}>
                    {s.label}
                </div>
                <div className="text-[10px] text-gray-500 leading-tight">
                    {s.desc}
                </div>
                {activeStrategy === s.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D4AF37]"></div>
                )}
            </button>
        ))}
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto">
          {isLoading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-3 text-gray-500">
                  <Loader2 className="w-8 h-8 animate-spin text-[#D4AF37]" />
                  <span className="text-sm">正在扫描全市场数据...</span>
              </div>
          ) : (
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-gray-800/30 text-xs text-gray-500 border-b border-gray-700">
                        <th className="p-4 font-medium">股票名称/代码</th>
                        <th className="p-4 font-medium text-right">最新价</th>
                        <th className="p-4 font-medium text-right">涨跌幅</th>
                        <th className="p-4 font-medium text-right">市盈率(TTM)</th>
                        <th className="p-4 font-medium">入选理由 (32角色解读)</th>
                        <th className="p-4 font-medium text-center">综合评级</th>
                        <th className="p-4 font-medium text-right">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 text-sm">
                    {stocks?.map((stock, index) => (
                        <tr key={stock.code} className="hover:bg-gray-800/50 transition-colors group cursor-pointer" onClick={() => router.push(`/stock/${stock.code}`)}>
                            <td className="p-4">
                                <div className="font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors">{stock.name}</div>
                                <div className="text-xs text-gray-500 font-mono">{stock.code}</div>
                            </td>
                            <td className={cn("p-4 text-right font-mono font-bold", stock.changePercent > 0 ? "text-red-500" : "text-green-500")}>
                                {Number(stock.price).toFixed(2)}
                            </td>
                            <td className={cn("p-4 text-right font-mono font-bold", stock.changePercent > 0 ? "text-red-500" : "text-green-500")}>
                                {stock.changePercent > 0 ? '+' : ''}{stock.changePercent}%
                            </td>
                            <td className="p-4 text-right font-mono text-gray-400">
                                {stock.pe}
                            </td>
                            <td className="p-4">
                                <div className="flex items-start gap-2">
                                    <Zap className="w-3.5 h-3.5 text-[#D4AF37] mt-0.5 shrink-0" />
                                    <span className="text-xs text-gray-300 leading-relaxed max-w-xs block">
                                        {stock.reason}
                                    </span>
                                </div>
                            </td>
                            <td className="p-4 text-center">
                                <div className="flex items-center justify-center gap-0.5">
                                    {[...Array(stock.rating)].map((_, i) => (
                                        <Star key={i} className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                                    ))}
                                    {[...Array(5 - stock.rating)].map((_, i) => (
                                        <Star key={i} className="w-3 h-3 text-gray-700 fill-gray-700" />
                                    ))}
                                </div>
                            </td>
                            <td className="p-4 text-right">
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedStock({ code: stock.code, name: stock.name });
                                    }}
                                    className="text-xs bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 px-3 py-1.5 rounded hover:bg-[#D4AF37] hover:text-[#1E293B] transition-colors font-medium flex items-center gap-1 ml-auto"
                                >
                                    深度分析
                                    <ChevronRight className="w-3 h-3" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          )}
      </div>

      {/* Deep Analysis Modal */}
      {selectedStock && (
        <DeepAnalysisModal 
            isOpen={!!selectedStock}
            onClose={() => setSelectedStock(null)}
            code={selectedStock.code}
            name={selectedStock.name}
        />
      )}
    </div>
  );
}