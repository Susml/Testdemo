import React, { useState } from 'react';
import Link from 'next/link';
import { Star, RotateCcw, LayoutGrid, BarChart2, PieChart, LineChart, Layers, Info, ArrowRightLeft } from 'lucide-react';
import { useWatchList, WatchListSector } from '@/hooks/useWatchList';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SectorComparisonModal } from './SectorComparisonModal';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface WatchListProps {
  // Optional: if provided, use these (for SSR/API), otherwise use hook
  initialStocks?: any[]; 
  onOpenSector?: (sector: any) => void;
}

export function WatchList({ initialStocks, onOpenSector }: WatchListProps) {
  const { stocks, sectors, isLoaded } = useWatchList();
  const [activeTab, setActiveTab] = useState<'stock' | 'sector'>('stock');
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);

  // Use hook data if loaded, otherwise fallback to initial (if any)
  const displayStocks = isLoaded ? stocks : (initialStocks || []);
  const displaySectors = isLoaded ? sectors : [];

  // Prepare comparison data (mock extra fields for now since watchlist only has basic)
  const comparisonSectors = displaySectors.map(s => ({
    ...s,
    pe: 20 + Math.random() * 30, // Mock
    pb: 2 + Math.random() * 5, // Mock
    turnoverRate: 1 + Math.random() * 5, // Mock
    netInflow: (Math.random() - 0.5) * 1000000000, // Mock
    riskLevel: Math.random() > 0.7 ? 'R4' : 'R3', // Mock
  }));

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-4 h-full flex flex-col">
      {/* Header with Tabs */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex bg-gray-800 rounded-lg p-1 gap-1">
            <button
              onClick={() => setActiveTab('stock')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all",
                activeTab === 'stock' ? "bg-[#D4AF37] text-[#1E293B] shadow-sm" : "text-gray-400 hover:text-gray-200"
              )}
            >
              <Star className="w-3.5 h-3.5" /> 自选股
            </button>
            <button
              onClick={() => setActiveTab('sector')}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all",
                activeTab === 'sector' ? "bg-[#D4AF37] text-[#1E293B] shadow-sm" : "text-gray-400 hover:text-gray-200"
              )}
            >
              <Layers className="w-3.5 h-3.5" /> 自选板块
            </button>
        </div>
        <div className="flex gap-2">
          {activeTab === 'sector' && displaySectors.length > 1 && (
             <button 
                onClick={() => setIsComparisonOpen(true)}
                className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-[#D4AF37] transition-colors" 
                title="板块对比"
             >
                <ArrowRightLeft className="w-4 h-4" />
             </button>
          )}
          <button className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-[#D4AF37] transition-colors" title="刷新">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-[#D4AF37] transition-colors" title="分组管理">
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List Content */}
      <div className="space-y-3 flex-1 overflow-y-auto pr-1 custom-scrollbar">
        {activeTab === 'stock' ? (
            displayStocks.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-xs flex flex-col items-center gap-2">
                    <div className="p-3 bg-gray-800 rounded-full">
                        <Star className="w-6 h-6 text-gray-600" />
                    </div>
                    暂无自选股<br/>请在个股详情页添加
                </div>
            ) : (
                displayStocks.map((stock) => (
                    <div key={stock.code} className="bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-[#D4AF37]/30 rounded-lg p-3 transition-all group relative">
                    <Link href={`/stock/${stock.code}`} className="block mb-2">
                        <div className="flex justify-between items-start cursor-pointer">
                        <div>
                            <div className="font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors">{stock.name}</div>
                            <div className="text-xs text-gray-500 font-mono">{stock.code}</div>
                        </div>
                        <div className="text-right">
                            <div className={cn("font-bold font-mono", stock.changePercent > 0 ? 'text-red-500' : stock.changePercent < 0 ? 'text-green-500' : 'text-gray-400')}>
                            {stock.price.toFixed(2)}
                            </div>
                            <div className={cn("text-xs font-mono", stock.changePercent > 0 ? 'text-red-400' : stock.changePercent < 0 ? 'text-green-400' : 'text-gray-500')}>
                            {stock.changePercent > 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                            </div>
                        </div>
                        </div>
                    </Link>
                    
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700/30 relative z-10">
                        <div className="flex gap-0.5 group/stars relative cursor-help">
                        {[...Array(5)].map((_, i) => (
                            <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < stock.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-gray-600'}`} 
                            />
                        ))}
                        <div className="absolute bottom-full left-0 mb-2 w-48 bg-gray-900 text-xs text-gray-300 p-2 rounded shadow-lg border border-gray-700 opacity-0 group-hover/stars:opacity-100 pointer-events-none transition-opacity z-20">
                            综合星级：{stock.rating}星<br/>
                            基于32角色全维度投研分析的综合评级，星级越高，综合质地越优。
                        </div>
                        </div>
                        <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Link href={`/stock/${stock.code}`} className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-[#D4AF37]" title="行情">
                            <BarChart2 className="w-3.5 h-3.5" />
                        </Link>
                        <Link href={`/analysis?code=${stock.code}`} className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-[#D4AF37]" title="分析">
                            <PieChart className="w-3.5 h-3.5" />
                        </Link>
                        </div>
                    </div>
                    </div>
                ))
            )
        ) : (
            displaySectors.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-xs flex flex-col items-center gap-2">
                    <div className="p-3 bg-gray-800 rounded-full">
                        <Layers className="w-6 h-6 text-gray-600" />
                    </div>
                    暂无自选板块<br/>请在板块中心添加
                </div>
            ) : (
                displaySectors.map((sector) => (
                    <div 
                        key={sector.code} 
                        onClick={() => onOpenSector && onOpenSector(sector)}
                        className="bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-[#D4AF37]/30 rounded-lg p-3 transition-all group relative cursor-pointer"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <div className="font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors">{sector.name}</div>
                                <div className="text-xs text-gray-500 font-mono">{sector.code}</div>
                            </div>
                            <div className="text-right">
                                <div className={cn("font-bold font-mono", sector.changePercent > 0 ? 'text-red-500' : sector.changePercent < 0 ? 'text-green-500' : 'text-gray-400')}>
                                {sector.changePercent > 0 ? '+' : ''}{sector.changePercent.toFixed(2)}%
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700/30 relative z-10">
                            <div className="flex gap-0.5 group/stars relative cursor-help">
                                {[...Array(5)].map((_, i) => (
                                    <Star 
                                    key={i} 
                                    className={`w-3 h-3 ${i < sector.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-gray-600'}`} 
                                    />
                                ))}
                            </div>
                            <div className="text-xs text-[#D4AF37] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                详情 <BarChart2 className="w-3 h-3" />
                            </div>
                        </div>
                    </div>
                ))
            )
        )}
      </div>

      <div className="relative group/btn mt-auto pt-4">
        <button className="w-full py-2 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-[#D4AF37] rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
          <Star className="w-4 h-4" />
          一键批量分析
        </button>
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max bg-gray-900 text-xs text-gray-300 p-2 rounded shadow-lg border border-gray-700 opacity-0 group-hover/btn:opacity-100 pointer-events-none transition-opacity z-20">
          对当前列表内所有标的进行32角色深度扫描
        </div>
      </div>

      <SectorComparisonModal 
        isOpen={isComparisonOpen} 
        onClose={() => setIsComparisonOpen(false)} 
        sectors={comparisonSectors} 
      />
    </div>
  );
}