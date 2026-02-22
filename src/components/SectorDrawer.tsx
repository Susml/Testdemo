'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, ArrowRight, ArrowLeft, ChevronRight, Loader2, ArrowUp, ArrowDown, 
  Search, Star, Info, Activity, Zap, BarChart2, Calendar, TrendingUp, AlertTriangle, 
  Plus, LineChart, Check
} from 'lucide-react';
import useSWR from 'swr';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const KLineChart = dynamic(() => import('./KLineChart').then(mod => mod.KLineChart), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] flex items-center justify-center bg-[#1E293B] text-gray-500 text-xs">
      <Loader2 className="w-6 h-6 animate-spin mr-2" />
      K线加载中...
    </div>
  ),
});

import { SectorAnalysisModal } from './SectorAnalysisModal';
import { useWatchList, WatchListStock, WatchListSector } from '@/hooks/useWatchList';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface Sector {
  code: string;
  name: string;
  changePercent: number;
  leadStockName: string;
  leadStockChange: number;
  upCount: number;
  downCount: number;
  amount: number;
  // 32 角色模拟字段
  rating: number;
  tags: string[];
  riskLevel: string;
  analysis: string;
  turnoverRate: number;
  netInflow: number;
}

interface Stock {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  turnoverRate: number;
  marketCap: number;
  pe: number; // TTM or Dynamic
  rating: number;
  highlight: string;
}

interface SectorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialSectorCode?: string | null; // Support opening specific sector
}

export function SectorDrawer({ isOpen, onClose, initialSectorCode }: SectorDrawerProps) {
  const router = useRouter();
  const { toggleSector, isSectorWatched, toggleStock, isStockWatched } = useWatchList();
  
  const [activeTab, setActiveTab] = useState<'industry' | 'concept' | 'region'>('industry');
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTooltip, setShowTooltip] = useState<string | null>(null);
  const [isAnalysisExpanded, setIsAnalysisExpanded] = useState(false);
  const [isMarketClosed, setIsMarketClosed] = useState(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [quickViewStock, setQuickViewStock] = useState<Stock | null>(null);

  // Check market status (simple client-side check)
  useEffect(() => {
    const checkMarketStatus = () => {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const day = now.getDay();
        
        // Weekend
        if (day === 0 || day === 6) {
            setIsMarketClosed(true);
            return;
        }

        const currentTime = hours * 100 + minutes;
        // Trading hours: 9:30-11:30, 13:00-15:00
        const isTrading = (currentTime >= 930 && currentTime <= 1130) || (currentTime >= 1300 && currentTime <= 1500);
        setIsMarketClosed(!isTrading);
    };
    
    checkMarketStatus();
    const interval = setInterval(checkMarketStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Sectors
  const { data: sectors, isLoading: isSectorsLoading } = useSWR<Sector[]>(
    isOpen ? `/api/market/sector?type=${activeTab}&sort=desc` : null,
    fetcher,
    { refreshInterval: isMarketClosed ? 0 : 5000 }
  );

  // Handle initialSectorCode
  useEffect(() => {
    if (isOpen && initialSectorCode && sectors) {
        const found = sectors.find(s => s.code === initialSectorCode);
        if (found) {
            setSelectedSector(found);
        } else {
            // If not found in current tab, maybe switch tab? 
            // For simplicity, we assume user is in correct tab or we just wait.
            // In a real app, we might need to search across all types or fetch specific sector detail.
        }
    }
  }, [isOpen, initialSectorCode, sectors]);

  // Fetch Stocks for Selected Sector
  const { data: stocks, isLoading: isStocksLoading } = useSWR<Stock[]>(
    selectedSector ? `/api/market/sector/stocks?code=${selectedSector.code}` : null,
    fetcher,
    { refreshInterval: isMarketClosed ? 0 : 3000 }
  );

  // Filter Sectors
  const filteredSectors = sectors?.filter(s => s.name.includes(searchQuery) || s.code.includes(searchQuery));

  // Close on Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Content */}
      <div className={cn(
          "relative w-full max-w-2xl bg-[#1E293B] h-full shadow-2xl border-l border-gray-700 flex flex-col animate-in slide-in-from-right duration-300",
          // Mobile Optimization: Full width on mobile
          "w-screen md:w-full"
      )}>
        
        {/* Market Status Banner */}
        {isMarketClosed && (
            <div className="bg-gray-800/80 border-b border-gray-700 px-4 py-1 text-center text-[10px] text-gray-400">
                当前为A股休市时段，数据已锁定为上一交易日收盘终值
            </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-[#0F172A]">
          <div className="flex items-center gap-3">
            {selectedSector ? (
              <button 
                onClick={() => setSelectedSector(null)}
                className="p-1 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white"
                title="返回板块列表"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-7 h-7 bg-[#D4AF37]/10 rounded flex items-center justify-center">
                 <BarChart2 className="w-4 h-4 text-[#D4AF37]" />
              </div>
            )}
            <div>
                <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2 group cursor-help relative">
                {selectedSector ? selectedSector.name : '板块数据中心'}
                {selectedSector && (
                     <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5 ml-2" title="32角色综合评级：基于基本面、资金面、政策面、技术面全维度打分">
                            {[...Array(selectedSector.rating)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                            ))}
                        </div>
                        {/* Watchlist Toggle for Sector */}
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleSector({
                                    code: selectedSector.code,
                                    name: selectedSector.name,
                                    changePercent: selectedSector.changePercent,
                                    rating: selectedSector.rating
                                });
                            }}
                            className="p-1 hover:bg-gray-800 rounded transition-colors"
                            title={isSectorWatched(selectedSector.code) ? "取消自选" : "加入自选"}
                        >
                            <Star className={cn(
                                "w-4 h-4 transition-colors",
                                isSectorWatched(selectedSector.code) ? "text-[#D4AF37] fill-[#D4AF37]" : "text-gray-500 hover:text-[#D4AF37]"
                            )} />
                        </button>
                    </div>
                )}
                <div className="hidden group-hover:block absolute top-full left-0 mt-2 z-50 w-64 p-2 bg-gray-900 border border-gray-700 rounded shadow-xl text-xs text-gray-300 font-normal">
                    ★★★★★ 32角色全维度投研评级，综合质地越优，星级越高
                </div>
                </h2>
                {!selectedSector && (
                    <div className="text-[10px] text-gray-500 flex items-center gap-1">
                        <span>32角色全维度扫描</span>
                        <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                        <span>实时监控</span>
                    </div>
                )}
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col bg-[#0F172A]">
          
          {!selectedSector ? (
            /* Sector List View */
            <>
              {/* Sector Rotation Calendar (Mock) */}
              <div className="p-3 bg-[#1E293B] border-b border-gray-700">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span className="text-xs font-bold text-gray-200">5日板块轮动</span>
                    </div>
                    <span className="text-[10px] text-gray-500">主力资金流向监控</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                    {['T-4', 'T-3', 'T-2', '昨日', '今日'].map((day, i) => (
                        <button 
                            key={i} 
                            onClick={() => {
                                // Mock logic: Find a sector and select it
                                const mockSector = filteredSectors?.[i] || null;
                                if (mockSector) setSelectedSector(mockSector);
                            }}
                            className="bg-gray-800/50 rounded p-1.5 text-center border border-gray-700/50 hover:bg-gray-700/50 transition-colors cursor-pointer"
                        >
                            <div className="text-[10px] text-gray-500 mb-1">{day}</div>
                            <div className="text-[10px] font-bold text-gray-300 truncate">
                                {['半导体', '新能源', '白酒', 'AI应用', '低空经济'][i]}
                            </div>
                            <div className={cn("text-[9px] mt-0.5", i % 2 === 0 ? "text-red-500" : "text-green-500")}>
                                {i % 2 === 0 ? '+2.4%' : '-1.1%'}
                            </div>
                        </button>
                    ))}
                </div>
              </div>

              {/* Search Bar */}
              <div className="p-3 bg-[#1E293B] border-b border-gray-700">
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input 
                        type="text" 
                        placeholder="搜索板块名称/代码，支持行业/概念/地域板块搜索" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/50 transition-colors"
                      />
                  </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-700 bg-[#1E293B]">
                {[
                  { id: 'industry', label: '行业板块' },
                  { id: 'concept', label: '概念板块' },
                  { id: 'region', label: '地域板块' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex-1 py-3 text-sm font-bold transition-colors relative flex items-center justify-center gap-1",
                      activeTab === tab.id ? "text-[#D4AF37]" : "text-gray-400 hover:text-gray-200"
                    )}
                  >
                    {tab.label}
                    {tab.id === 'region' && (
                        <div className="group relative">
                            <Info className="w-3 h-3 text-gray-500 cursor-help" />
                             <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-2 bg-gray-900 border border-gray-700 rounded shadow-xl text-[10px] text-gray-300 z-50">
                                ★★★ 基于区域政策、龙头股质地、资金流向综合评级
                            </div>
                        </div>
                    )}
                    {activeTab === tab.id && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#D4AF37]" />
                    )}
                  </button>
                ))}
              </div>

              {/* List Header */}
              <div className="grid grid-cols-12 px-4 py-2 text-xs text-gray-500 bg-gray-800/30 border-b border-gray-700">
                  <div className="col-span-1 text-center">排名</div>
                  <div className="col-span-4">板块名称/评级</div>
                  <div className="col-span-2 text-right">涨跌幅</div>
                  <div className="col-span-3 text-right">领涨股</div>
                  <div className="col-span-2 text-right">涨跌分布</div>
              </div>

              {/* List Body */}
              <div className="flex-1 overflow-y-auto bg-[#1E293B]">
                {isSectorsLoading ? (
                  <div className="flex items-center justify-center h-full text-[#D4AF37]">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : (
                  <div className="divide-y divide-gray-800">
                    {filteredSectors?.map((sector, index) => (
                      <div 
                        key={sector.code}
                        onClick={() => setSelectedSector(sector)}
                        className="grid grid-cols-12 items-center px-4 py-3 hover:bg-gray-800/50 cursor-pointer transition-colors group relative"
                        onMouseEnter={() => setShowTooltip(sector.code)}
                        onMouseLeave={() => setShowTooltip(null)}
                      >
                        <div className="col-span-1 flex justify-center">
                            <span className={cn(
                                "w-5 h-5 flex items-center justify-center rounded text-[10px] font-bold font-mono",
                                index < 3 ? "bg-[#D4AF37] text-[#1E293B]" : "bg-gray-700 text-gray-400"
                            )}>
                                {index + 1}
                            </span>
                        </div>
                        <div className="col-span-4 pr-2 relative">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors truncate">{sector.name}</span>
                                <div className="flex gap-0.5">
                                    {[...Array(Math.min(sector.rating, 5))].map((_, i) => (
                                        <Star key={i} className="w-2.5 h-2.5 text-[#D4AF37] fill-[#D4AF37]" />
                                    ))}
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                                {sector.tags?.map(tag => (
                                    <span key={tag} className={cn(
                                        "text-[9px] px-1 rounded border",
                                        ['情绪高潮', '资金流入', '业绩预增', '机构抱团'].some(t => tag.includes(t)) ? "bg-red-500/10 text-red-400 border-red-500/30" :
                                        ['政策催化', '低估值'].some(t => tag.includes(t)) ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" :
                                        "bg-green-500/10 text-green-400 border-green-500/30"
                                    )}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            
                            {/* Custom Hover Tooltip */}
                            {showTooltip === sector.code && (
                                <div className="absolute top-full left-0 z-10 mt-2 w-64 bg-gray-900 border border-[#D4AF37]/30 rounded shadow-xl p-3 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="flex items-start gap-2">
                                        <Zap className="w-3.5 h-3.5 text-[#D4AF37] mt-0.5 shrink-0" />
                                        <div>
                                            <div className="text-[10px] font-bold text-[#D4AF37] mb-1">32角色·一句话解读</div>
                                            <p className="text-xs text-gray-300 leading-tight">
                                                {sector.analysis}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className={cn(
                            "col-span-2 text-right font-bold font-mono text-sm",
                            sector.changePercent > 0 ? "text-red-500" : "text-green-500"
                        )}>
                            {sector.changePercent > 0 ? '+' : ''}{sector.changePercent.toFixed(2)}%
                        </div>
                        <div className="col-span-3 text-right text-sm text-gray-400 truncate pl-2">
                            <span className="text-gray-300 mr-1 block truncate text-xs">{sector.leadStockName}</span>
                            <span className={cn(
                                "text-xs font-bold font-mono",
                                sector.leadStockChange > 0 ? "text-red-500" : "text-green-500"
                            )}>
                                {sector.leadStockChange > 0 ? '+' : ''}{sector.leadStockChange.toFixed(2)}%
                            </span>
                        </div>
                        <div className="col-span-2 pl-2 flex flex-col justify-center h-full">
                            {/* 涨跌家数可视化进度条 */}
                            <div className="w-full h-1.5 flex rounded-full overflow-hidden bg-gray-700">
                                <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${(sector.upCount / (sector.upCount + sector.downCount)) * 100}%` }}></div>
                                <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${(sector.downCount / (sector.upCount + sector.downCount)) * 100}%` }}></div>
                            </div>
                            <div className="flex justify-between text-[9px] text-gray-500 mt-0.5 font-mono">
                                <span className="text-red-400">{sector.upCount}</span>
                                <span className="text-green-400">{sector.downCount}</span>
                            </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Sector Detail View */
            <>
               {/* Detail Header Info (核心看板) */}
               <div className="p-4 bg-gray-800/30 border-b border-gray-700 space-y-4">
                   <div className="grid grid-cols-4 gap-3">
                        <div className="bg-gray-800/50 p-2.5 rounded border border-gray-700/50 flex flex-col items-center justify-center group relative cursor-help">
                            <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
                                <BarChart2 className="w-3 h-3" /> 成交额
                            </div>
                            <div className="text-sm font-bold text-gray-200 font-mono">{(selectedSector.amount / 100000000).toFixed(2)}亿</div>
                        </div>
                        <div className="bg-gray-800/50 p-2.5 rounded border border-gray-700/50 flex flex-col items-center justify-center group relative cursor-help">
                            <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
                                <Activity className="w-3 h-3" /> 换手率
                            </div>
                            <div className="text-sm font-bold text-[#D4AF37] font-mono">{selectedSector.turnoverRate.toFixed(2)}%</div>
                        </div>
                        <div className="bg-gray-800/50 p-2.5 rounded border border-gray-700/50 flex flex-col items-center justify-center group relative cursor-help">
                            <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" /> 主力净流入
                            </div>
                            <div className={cn("text-sm font-bold font-mono", selectedSector.netInflow > 0 ? "text-red-500" : "text-green-500")}>
                                {(selectedSector.netInflow / 100000000).toFixed(2)}亿
                            </div>
                            <div className="hidden group-hover:block absolute bottom-full mb-2 z-50 w-48 p-2 bg-gray-900 border border-gray-700 rounded shadow-xl text-[10px] text-gray-300">
                                当日板块内所有个股的主力资金净流入总和，数值越高，大资金越看好
                            </div>
                        </div>
                        <div className="bg-gray-800/50 p-2.5 rounded border border-gray-700/50 flex flex-col items-center justify-center group relative cursor-help">
                            <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> 风险评级
                            </div>
                            <div className={cn("text-sm font-bold font-mono", 
                                selectedSector.riskLevel === 'R5' ? 'text-red-500' : 
                                selectedSector.riskLevel === 'R4' ? 'text-orange-500' : 
                                selectedSector.riskLevel === 'R2' ? 'text-green-500' : 'text-yellow-500'
                            )}>
                                {selectedSector.riskLevel}
                            </div>
                            <div className="hidden group-hover:block absolute bottom-full mb-2 z-50 w-48 p-2 bg-gray-900 border border-gray-700 rounded shadow-xl text-[10px] text-gray-300">
                                {selectedSector.riskLevel === 'R3' ? 'R3中风险，适配平衡型及以上投资者' : 
                                 selectedSector.riskLevel === 'R4' ? 'R4中高风险，适配进取型及以上投资者' :
                                 selectedSector.riskLevel === 'R5' ? 'R5高风险，适配激进型投资者' : 'R2中低风险，适配稳健型及以上投资者'}
                            </div>
                        </div>
                   </div>
                   
                   {/* 32角色解读卡片 */}
                   <div className="bg-gradient-to-r from-[#D4AF37]/10 to-transparent border-l-2 border-[#D4AF37] rounded-r p-3 flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                             <div className="flex gap-3">
                                <div className="mt-0.5">
                                    <Zap className="w-4 h-4 text-[#D4AF37]" />
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-[#D4AF37] mb-1 flex items-center gap-2">
                                        32角色·智能解读
                                        <span className="text-[9px] px-1 py-0.5 rounded bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30">AI生成</span>
                                    </div>
                                    <p className="text-xs text-gray-300 leading-relaxed">
                                        {selectedSector.analysis}
                                    </p>
                                </div>
                             </div>
                             <button 
                                onClick={() => setIsAnalysisExpanded(!isAnalysisExpanded)}
                                className="text-[10px] text-[#D4AF37] hover:underline shrink-0"
                             >
                                {isAnalysisExpanded ? '收起' : '展开'}
                             </button>
                        </div>
                        
                        {isAnalysisExpanded && (
                            <div className="mt-2 pt-2 border-t border-[#D4AF37]/20 pl-7 animate-in fade-in slide-in-from-top-2">
                                <div className="space-y-2 text-xs text-gray-400">
                                    <div className="flex gap-2">
                                        <span className="text-[#D4AF37] font-bold shrink-0">行业首席:</span>
                                        <span>该板块当前处于景气度上行周期，产业链上下游订单饱满，预计未来两个季度业绩持续释放。</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-[#D4AF37] font-bold shrink-0">政策研究:</span>
                                        <span>近期出台的行业扶持政策力度超预期，将在税收优惠和信贷支持方面提供实质性利好。</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-[#D4AF37] font-bold shrink-0">资金流向:</span>
                                        <span>北向资金连续3日净流入，机构席位买入占比提升，筹码集中度趋于集中。</span>
                                    </div>
                                </div>
                            </div>
                        )}
                   </div>

                   <div className="flex items-center justify-between pt-1">
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Info className="w-3 h-3" />
                            成分股：{selectedSector.upCount + selectedSector.downCount} 只
                        </div>
                        <button 
                            onClick={() => setIsAnalysisModalOpen(true)}
                            className="text-xs bg-[#D4AF37] text-[#1E293B] px-4 py-2 rounded font-bold hover:bg-[#b8962e] transition-colors shadow-lg shadow-[#D4AF37]/20 flex items-center gap-1.5 group"
                        >
                            板块深度分析（32角色矩阵）
                            <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                   </div>
               </div>

               {/* Sector K-Line Chart */}
               <div className="px-4 py-2 bg-[#1E293B] border-b border-gray-700">
                    <h3 className="text-xs font-bold text-gray-400 mb-2 flex items-center gap-2">
                        <Activity className="w-3.5 h-3.5 text-[#D4AF37]" />
                        板块K线走势
                    </h3>
                    <div className="h-[350px] overflow-hidden rounded bg-[#0F172A] border border-gray-700/50 relative">
                        {/* Use key to force remount when sector changes */}
                        <KLineChart key={selectedSector.code} code={selectedSector.code} />
                    </div>
               </div>

               {/* Stock List Header */}
               <div className="grid grid-cols-12 px-4 py-2 text-xs text-gray-500 bg-gray-800/30 border-b border-gray-700">
                  <div className="col-span-3">股票名称/代码</div>
                  <div className="col-span-2 text-right">最新价</div>
                  <div className="col-span-2 text-right">涨跌幅</div>
                  <div className="col-span-2 text-right">市盈率(TTM)</div>
                  <div className="col-span-3 pl-2 text-right">操作</div>
               </div>

               {/* Stock List Body */}
               <div className="flex-1 overflow-y-auto bg-[#1E293B]">
                 {isStocksLoading ? (
                    <div className="flex items-center justify-center h-full text-[#D4AF37]">
                        <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                 ) : stocks && stocks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2">
                        <div className="p-3 rounded-full bg-gray-800/50">
                            <Info className="w-6 h-6 text-gray-600" />
                        </div>
                        <div className="text-sm font-medium">暂无成分股数据</div>
                        <div className="text-xs text-gray-600">该板块可能暂未收录个股或接口数据异常</div>
                    </div>
                 ) : (
                    <div className="divide-y divide-gray-800">
                        {stocks?.map((stock) => (
                            <div 
                                key={stock.code}
                                className="grid grid-cols-12 items-center px-4 py-3 hover:bg-gray-800/50 transition-colors group"
                            >
                                <div 
                                    className="col-span-3 cursor-pointer"
                                    onClick={() => {
                                        onClose();
                                        router.push(`/stock/${stock.code}`);
                                    }}
                                >
                                    <div className="font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors truncate" title={stock.name}>{stock.name}</div>
                                    <div className="text-xs text-gray-500 font-mono flex items-center gap-1">
                                        {stock.code}
                                        {stock.marketCap > 100000000000 && (
                                            <span className="text-[8px] px-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 shrink-0">龙头</span>
                                        )}
                                    </div>
                                </div>
                                <div className={cn(
                                    "col-span-2 text-right font-mono font-medium",
                                    stock.changePercent > 0 ? "text-red-500" : "text-green-500"
                                )}>
                                    {stock.price.toFixed(2)}
                                </div>
                                <div className={cn(
                                    "col-span-2 text-right font-mono font-bold",
                                    stock.changePercent > 0 ? "text-red-500" : "text-green-500"
                                )}>
                                    {stock.changePercent > 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                                </div>
                                <div className="col-span-2 text-right font-mono text-gray-400 text-sm">
                                    {stock.pe > 0 ? stock.pe.toFixed(1) : '-'}
                                </div>
                                <div className="col-span-3 pl-2 flex justify-end items-center gap-2">
                                     <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleStock({
                                                code: stock.code,
                                                name: stock.name,
                                                price: stock.price,
                                                changePercent: stock.changePercent,
                                                rating: stock.rating
                                            });
                                        }}
                                        className="p-1.5 rounded bg-gray-700 hover:bg-[#D4AF37] hover:text-[#1E293B] transition-colors"
                                        title={isStockWatched(stock.code) ? "取消自选" : "加入自选"}
                                     >
                                        <Plus className={cn(
                                            "w-3.5 h-3.5",
                                            isStockWatched(stock.code) ? "rotate-45 text-[#D4AF37]" : "text-gray-400"
                                        )} />
                                     </button>
                                     <button 
                                        onClick={() => {
                                            onClose();
                                            router.push(`/stock/${stock.code}`);
                                        }}
                                        className="p-1.5 rounded bg-gray-700 hover:bg-[#D4AF37] hover:text-[#1E293B] text-gray-400 transition-colors" title="查看详情"
                                     >
                                        <LineChart className="w-3.5 h-3.5" />
                                     </button>
                                </div>
                            </div>
                        ))}
                    </div>
                 )}
               </div>
            </>
          )}

        </div>
        
        {/* Footer Disclaimer */}
        <div className="p-3 border-t border-gray-800 bg-[#0F172A] text-center">
             <div className="text-[10px] text-gray-500 leading-tight">
                数据来源：东方财富 | 分析模型：32角色全维度投研矩阵 | 行情延迟15分钟
            </div>
            <div className="text-[10px] text-gray-600 mt-1 scale-90">
                本内容仅为公开数据参考，不构成任何投资建议
            </div>
        </div>
      </div>

      {/* Analysis Modal */}
      {selectedSector && (
        <SectorAnalysisModal 
            isOpen={isAnalysisModalOpen}
            onClose={() => setIsAnalysisModalOpen(false)}
            code={selectedSector.code}
            name={selectedSector.name}
        />
      )}

      {/* Stock Quick View Modal */}
      <StockQuickViewModal 
        isOpen={!!quickViewStock}
        onClose={() => setQuickViewStock(null)}
        stock={quickViewStock}
      />
    </div>
  );
}