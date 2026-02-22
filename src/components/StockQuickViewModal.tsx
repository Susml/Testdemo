'use client';

import React from 'react';
import { X, ArrowRight, BarChart2, Star, Maximize2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useRouter } from 'next/navigation';

const KLineChart = dynamic(() => import('@/components/KLineChart').then(mod => mod.KLineChart), {
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-gray-900 animate-pulse rounded-lg" />,
});

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface StockQuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  stock: {
    code: string;
    name: string;
    price: number;
    changePercent: number;
  } | null;
}

export function StockQuickViewModal({ isOpen, onClose, stock }: StockQuickViewModalProps) {
  const router = useRouter();

  if (!isOpen || !stock) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-3xl bg-[#1E293B] rounded-2xl shadow-2xl border border-gray-700 flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-[#0F172A]">
          <div className="flex items-center gap-4">
            <div>
                <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                  {stock.name}
                  <span className="text-sm font-mono text-gray-400 font-normal">({stock.code})</span>
                </h2>
            </div>
            <div className={cn(
                "text-lg font-bold font-mono",
                stock.changePercent > 0 ? "text-red-500" : "text-green-500"
            )}>
                {stock.price.toFixed(2)}
                <span className="text-sm ml-2 bg-gray-800 px-1.5 py-0.5 rounded">
                    {stock.changePercent > 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                </span>
            </div>
          </div>
          <div className="flex gap-2">
             <button 
                onClick={() => router.push(`/stock/${stock.code}`)}
                className="text-xs bg-[#D4AF37]/10 text-[#D4AF37] px-3 py-1.5 rounded hover:bg-[#D4AF37]/20 transition-colors flex items-center gap-1"
             >
                <Maximize2 className="w-3 h-3" /> 全屏详情
             </button>
             <button 
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
             >
                <X className="w-5 h-5" />
             </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 bg-[#1E293B]">
            <div className="h-[400px] border border-gray-700 rounded-lg overflow-hidden relative">
                <KLineChart code={stock.code} />
            </div>
            
            <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50">
                    <div className="text-xs text-gray-500 mb-1">AI 简评</div>
                    <div className="text-sm text-gray-300">
                        {stock.changePercent > 3 ? '今日资金抢筹明显，突破短期压力位，量能配合良好。' : 
                         stock.changePercent < -3 ? '受板块情绪拖累，缩量回调，关注下方60日线支撑。' : 
                         '维持窄幅震荡走势，多空博弈激烈，等待方向选择。'}
                    </div>
                </div>
                <div className="flex items-center justify-end gap-3">
                    <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
                        <Star className="w-4 h-4" /> 加入自选
                    </button>
                    <button className="flex-1 bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
                        <BarChart2 className="w-4 h-4" /> 深度分析
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}