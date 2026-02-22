import React from 'react';
import { ArrowRightLeft, DollarSign, Wallet } from 'lucide-react';

interface CapitalFlowProps {
  mainInflow: number;
  northInflow: number;
  totalVolume: number;
  sentiment: string;
}

export function CapitalFlow({ mainInflow, northInflow, totalVolume, sentiment }: CapitalFlowProps) {
  const isMainInflow = mainInflow > 0;
  const isNorthInflow = northInflow > 0;

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full">
      <h3 className="text-lg font-bold text-gray-100 mb-5 flex items-center gap-2">
        <DollarSign className="w-5 h-5 text-[#D4AF37]" />
        实时资金流向
      </h3>
      
      <div className="space-y-4">
        {/* 两市总成交 */}
        <div className="flex justify-between items-center pb-3 border-b border-gray-700/50">
          <span className="text-sm text-gray-400 flex items-center gap-2">
            <Wallet className="w-4 h-4" /> 两市总成交
          </span>
          <div className="text-right">
             <span className="text-lg font-bold text-gray-200">{(totalVolume / 100).toFixed(0)}</span>
             <span className="text-xs text-gray-500 ml-1">亿</span>
          </div>
        </div>

        {/* 主力净流入 */}
        <div className="space-y-1 opacity-50 pointer-events-none" title="暂无实时数据">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">主力净流入</span>
            <span className="text-gray-500 font-mono">--</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden"></div>
        </div>

        {/* 北向资金 */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">北向资金</span>
            <span className={`font-bold ${isNorthInflow ? 'text-red-500' : 'text-green-500'}`}>
              {isNorthInflow ? '+' : ''}{northInflow.toFixed(2)}亿
            </span>
          </div>
           <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden relative">
             <div className="absolute top-0 bottom-0 left-1/2 w-px bg-gray-600 z-10"></div>
             <div 
                 className={`absolute top-0 h-full rounded-full transition-all duration-500 ${isNorthInflow ? 'bg-red-500' : 'bg-green-500'}`}
                 style={{
                     width: `${Math.min(Math.abs(northInflow) * 2, 50)}%`,
                     left: isNorthInflow ? '50%' : 'auto',
                     right: isNorthInflow ? 'auto' : '50%'
                 }}
             ></div>
          </div>
        </div>

        {/* 融资融券 (模拟) */}
         <div className="flex justify-between items-center pt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
             <ArrowRightLeft className="w-3 h-3" /> 融资余额
          </span>
          <span>1.45万亿 <span className="text-red-400">(+0.12%)</span></span>
        </div>
      </div>
    </div>
  );
}
