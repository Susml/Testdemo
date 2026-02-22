import React, { useState } from 'react';
import { ArrowUp, ArrowDown, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface Sector {
  name: string;
  code?: string; // Optional because API might not always return it in all contexts, but ideally should
  changePercent: number;
  topStock: string;
  topStockChange: number;
}

interface SectorRankProps {
  sectors: Sector[];
  onOpen: (code?: string) => void;
}

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export function SectorRank({ sectors, onOpen }: SectorRankProps) {
  const [activeTab, setActiveTab] = useState<'up' | 'down'>('up');

  // 模拟跌幅榜数据 (带代码)
  const downSectors: Sector[] = [
    { name: '教育', code: 'BK1042', changePercent: -3.45, topStock: '中公教育', topStockChange: -9.8 },
    { name: '旅游酒店', code: 'BK0485', changePercent: -2.12, topStock: '中国中免', topStockChange: -4.5 },
    { name: '房地产', code: 'BK0451', changePercent: -1.89, topStock: '万科A', topStockChange: -3.2 },
    { name: '光伏设备', code: 'BK1031', changePercent: -1.56, topStock: '隆基绿能', topStockChange: -2.8 },
    { name: '白酒', code: 'BK0477', changePercent: -1.23, topStock: '五粮液', topStockChange: -1.9 },
  ];

  const currentSectors = activeTab === 'up' ? sectors : downSectors;

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full relative overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('up')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1 transition-all",
              activeTab === 'up' ? "bg-red-500 text-white shadow-sm" : "text-gray-400 hover:text-gray-200"
            )}
          >
            <ArrowUp className="w-3 h-3" /> 领涨板块
          </button>
          <button
            onClick={() => setActiveTab('down')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1 transition-all",
              activeTab === 'down' ? "bg-green-500 text-white shadow-sm" : "text-gray-400 hover:text-gray-200"
            )}
          >
            <ArrowDown className="w-3 h-3" /> 领跌板块
          </button>
        </div>
        <button 
          onClick={() => onOpen()} // Open drawer (List View)
          className="text-xs text-[#D4AF37] hover:underline flex items-center gap-0.5"
        >
          查看详情 <ChevronRight className="w-3 h-3" />
        </button>
      </div>
      
      <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
        {currentSectors.map((sector, index) => (
          <div 
            key={index} 
            onClick={() => onOpen(sector.code)} // Open specific sector detail
            className="flex items-center justify-between p-2 hover:bg-gray-800/50 rounded-lg transition-colors border border-transparent hover:border-gray-700/50 group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className={cn(
                "w-5 h-5 rounded flex items-center justify-center text-xs font-bold shadow-sm",
                index === 0 ? "bg-[#D4AF37] text-[#1E293B]" :
                index === 1 ? "bg-gray-400 text-[#1E293B]" :
                index === 2 ? "bg-orange-700 text-white" : "bg-gray-800 text-gray-400"
              )}>
                {index + 1}
              </span>
              <div>
                <span className="text-sm font-bold text-gray-200 block group-hover:text-[#D4AF37] transition-colors">{sector.name}</span>
                <span className="text-xs text-gray-500">领{activeTab === 'up' ? '涨' : '跌'}: {sector.topStock}</span>
              </div>
            </div>
            
            <div className="text-right">
              <span className={cn(
                "text-sm font-bold block",
                sector.changePercent > 0 ? "text-red-500" : "text-green-500"
              )}>
                {sector.changePercent > 0 ? '+' : ''}{sector.changePercent.toFixed(2)}%
              </span>
              <span className={cn(
                "text-xs font-mono",
                sector.topStockChange > 0 ? "text-red-400/80" : "text-green-400/80"
              )}>
                {sector.topStockChange > 0 ? '+' : ''}{sector.topStockChange.toFixed(2)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}