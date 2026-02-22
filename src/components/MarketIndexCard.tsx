import React from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

interface MarketIndexCardProps {
  name: string;
  code: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  amount: number;
  open: number;
  prevClose: number;
  high: number;
  low: number;
  miniChartData: number[];
}

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export function MarketIndexCard({ 
  name, code, price, change, changePercent, volume, amount,
  open, prevClose, high, low, miniChartData
}: MarketIndexCardProps) {
  const isUp = change > 0;
  const isDown = change < 0;
  const colorClass = isUp ? 'text-red-500' : isDown ? 'text-green-500' : 'text-gray-400';
  const strokeColor = isUp ? '#ef4444' : isDown ? '#10b981' : '#9ca3af';
  const bgClass = isUp ? 'bg-red-500/5' : isDown ? 'bg-green-500/5' : 'bg-gray-500/5';
  const borderClass = isUp ? 'border-red-500/20' : isDown ? 'border-green-500/20' : 'border-gray-500/20';

  const chartData = miniChartData.map((val, idx) => ({ value: val }));

  return (
    <div className={cn("rounded-xl p-4 shadow-sm border bg-[#1E293B] relative overflow-hidden group hover:border-opacity-50 transition-all", bgClass, borderClass)}>
      {/* 迷你分时图背景 */}
      <div className="absolute bottom-0 left-0 right-0 h-16 opacity-10 pointer-events-none">
         <ResponsiveContainer width="100%" height="100%">
           <LineChart data={chartData}>
             <YAxis domain={['dataMin', 'dataMax']} hide />
             <Line type="monotone" dataKey="value" stroke={strokeColor} strokeWidth={2} dot={false} />
           </LineChart>
         </ResponsiveContainer>
      </div>

      <div className="flex justify-between items-start mb-2 relative z-10">
        <div>
          <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
            {name}
            <span className={cn("text-xs px-1.5 py-0.5 rounded border", colorClass, borderClass)}>
              {code}
            </span>
          </h3>
        </div>
        <div className={cn("text-sm font-bold", colorClass)}>
          {change > 0 ? '+' : ''}{changePercent.toFixed(2)}%
        </div>
      </div>
      
      <div className="flex items-baseline gap-3 mt-1 mb-4 relative z-10">
        <span className={cn("text-3xl font-bold tracking-tight", colorClass)}>
          {price.toFixed(2)}
        </span>
        <span className={cn("text-sm font-medium", colorClass)}>
          {change > 0 ? '+' : ''}{change.toFixed(2)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-y-1 gap-x-4 text-xs text-gray-400 relative z-10">
        <div className="flex justify-between">
          <span>今开</span>
          <span className={open > prevClose ? 'text-red-400' : 'text-green-400'}>{open.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>最高</span>
          <span className="text-red-400">{high.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>昨收</span>
          <span>{prevClose.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>最低</span>
          <span className="text-green-400">{low.toFixed(2)}</span>
        </div>
        <div className="flex justify-between col-span-2 pt-2 mt-1 border-t border-gray-700/30">
          <span>成交额</span>
          <span className="font-mono text-gray-300">{(amount / 100000000).toFixed(1)} 亿</span>
        </div>
      </div>
    </div>
  );
}
