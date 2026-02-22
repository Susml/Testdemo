import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Gauge, TrendingUp, TrendingDown, Layers, Zap } from 'lucide-react';

interface MarketDistributionProps {
  up: number;
  down: number;
  flat: number;
  limitUp: number;
  limitDown: number;
}

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export function MarketDistribution({ up, down, flat, limitUp, limitDown }: MarketDistributionProps) {
  const total = up + down + flat;
  const upPercent = (up / total) * 100;
  const downPercent = (down / total) * 100;
  const flatPercent = (flat / total) * 100;

  // 赚钱效应判断
  let sentiment = '中性';
  let sentimentColor = 'text-gray-300 bg-gray-800';
  
  if (upPercent > 65) {
    sentiment = '极强';
    sentimentColor = 'text-white bg-red-600';
  } else if (upPercent > 55) {
    sentiment = '较强';
    sentimentColor = 'text-red-100 bg-red-500/80';
  } else if (upPercent > 45) {
    sentiment = '中性';
    sentimentColor = 'text-gray-200 bg-gray-600';
  } else if (upPercent > 35) {
    sentiment = '较弱';
    sentimentColor = 'text-green-100 bg-green-500/80';
  } else {
    sentiment = '极差';
    sentimentColor = 'text-white bg-green-600';
  }

  // 情绪周期判断 (模拟)
  const sentimentCycle = limitUp > 50 ? '情绪高潮' : limitUp > 30 ? '情绪启动' : limitDown > 20 ? '情绪退潮' : '情绪冰点';
  const cycleColor = limitUp > 50 ? 'text-red-400' : limitUp > 30 ? 'text-orange-400' : limitDown > 20 ? 'text-green-400' : 'text-blue-400';

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full">
      <h3 className="text-lg font-bold text-gray-100 mb-5 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-[#D4AF37]" />
          市场情绪
        </span>
        <div className={cn("text-xs font-bold px-2 py-1 rounded shadow-sm transition-colors", sentimentColor)}>
          赚钱效应：{sentiment}
        </div>
      </h3>
      
      {/* 涨跌分布条 */}
      <div className="flex h-3 w-full rounded-full overflow-hidden bg-gray-800 border border-gray-700/50 relative mb-2">
        <div style={{ width: `${upPercent}%` }} className="bg-red-500 h-full transition-all duration-500"></div>
        <div style={{ width: `${flatPercent}%` }} className="bg-gray-500 h-full transition-all duration-500"></div>
        <div style={{ width: `${downPercent}%` }} className="bg-green-500 h-full transition-all duration-500"></div>
      </div>
      <div className="flex justify-between text-xs text-gray-400 font-medium mb-6">
        <span className="text-red-400 font-bold">{up}家</span>
        <span className="text-gray-400">{flat}家</span>
        <span className="text-green-400 font-bold">{down}家</span>
      </div>

      {/* 核心情绪指标 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/20 hover:bg-red-500/20 transition-colors">
          <div className="text-xs text-gray-400 flex items-center gap-1 mb-1">
            <TrendingUp className="w-3 h-3 text-red-500" /> 涨停家数
          </div>
          <div className="text-xl font-bold text-red-500">{limitUp}</div>
        </div>
        <div className="bg-green-500/10 rounded-lg p-3 border border-green-500/20 hover:bg-green-500/20 transition-colors">
          <div className="text-xs text-gray-400 flex items-center gap-1 mb-1">
            <TrendingDown className="w-3 h-3 text-green-500" /> 跌停家数
          </div>
          <div className="text-xl font-bold text-green-500">{limitDown}</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700 col-span-2 flex justify-between items-center hover:bg-gray-800 transition-colors">
          <div className="text-xs text-gray-400 flex items-center gap-1">
            <Layers className="w-3 h-3 text-[#D4AF37]" /> 最高连板
          </div>
          <div className="text-sm font-bold text-gray-200 flex items-center gap-3">
            <span><span className="text-[#D4AF37] text-lg mr-1">7</span>板</span>
            <span className={cn("text-xs font-normal flex items-center gap-1 bg-gray-900 px-2 py-0.5 rounded-full border border-gray-600", cycleColor)}>
              <Zap className="w-3 h-3" /> {sentimentCycle}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
