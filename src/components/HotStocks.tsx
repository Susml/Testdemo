import React from 'react';
import Link from 'next/link';
import { Flame, BadgeCheck } from 'lucide-react';
import { HotStock } from '@/app/api/market/route';

interface HotStocksProps {
  hotStocks: HotStock[];
  newbieStocks: HotStock[];
}

export function HotStocks({ hotStocks, newbieStocks }: HotStocksProps) {
  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full">
      <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
        <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
        热门与新手关注
      </h3>

      <div className="space-y-4">
        {/* 热门股 */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">全网热度 TOP3</div>
          {hotStocks.map((stock, idx) => (
            <Link href={`/stock/${stock.code}`} key={idx} className="flex justify-between items-center group cursor-pointer hover:bg-gray-800/50 p-2 rounded-lg transition-colors block">
              <div className="flex items-center gap-3">
                <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-red-500 text-white' : 'bg-gray-700 text-gray-300'}`}>
                  {idx + 1}
                </span>
                <div>
                  <div className="text-sm font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors">{stock.name}</div>
                  <div className="text-xs text-gray-500">{stock.reason}</div>
                </div>
              </div>
              <div className={`text-sm font-bold ${stock.changePercent > 0 ? 'text-red-500' : 'text-green-500'}`}>
                {stock.changePercent > 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
              </div>
            </Link>
          ))}
        </div>

        <div className="h-px bg-gray-700/50 my-2"></div>

        {/* 新手友好 */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <BadgeCheck className="w-3 h-3 text-[#D4AF37]" /> 新手友好标的
          </div>
          {newbieStocks.map((stock, idx) => (
            <Link href={`/stock/${stock.code}`} key={idx} className="flex justify-between items-center group cursor-pointer hover:bg-gray-800/50 p-2 rounded-lg transition-colors block">
              <div className="flex items-center gap-3">
                 <div className="w-1 h-8 bg-green-500/50 rounded-full"></div>
                <div>
                  <div className="text-sm font-bold text-gray-200 group-hover:text-[#D4AF37] transition-colors">{stock.name}</div>
                  <div className="text-xs text-gray-500">{stock.reason}</div>
                </div>
              </div>
               <div className="flex gap-0.5">
                  {[...Array(stock.rating)].map((_, i) => (
                    <span key={i} className="text-[10px] text-[#D4AF37]">★</span>
                  ))}
               </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
