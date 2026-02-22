'use client';

import React, { useState } from 'react';
import { X, Play, Settings, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface BacktestModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  name: string;
}

export function BacktestModal({ isOpen, onClose, code, name }: BacktestModalProps) {
  const [strategy, setStrategy] = useState('ma_cross');
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const runBacktest = () => {
    setIsRunning(true);
    setResult(null);
    
    // Simulate calculation
    setTimeout(() => {
        const totalReturn = (Math.random() * 40 - 10).toFixed(2);
        const winRate = (Math.random() * 40 + 40).toFixed(2);
        const maxDrawdown = (Math.random() * 15 + 5).toFixed(2);
        
        setResult({
            totalReturn,
            winRate,
            maxDrawdown,
            trades: Math.floor(Math.random() * 20 + 5),
            equityCurve: Array.from({length: 20}, (_, i) => 10000 * (1 + Math.sin(i/3) * 0.1 + i*0.02))
        });
        setIsRunning(false);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-2xl bg-[#1E293B] rounded-2xl shadow-2xl border border-gray-700 flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-700 bg-[#0F172A]">
          <div>
            <h2 className="text-lg font-bold text-gray-100 flex items-center gap-2">
              策略回测实验室
              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30">Beta</span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">标的：{name} ({code})</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-6 bg-[#1E293B]">
            
            {/* Settings */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-xs text-gray-400 flex items-center gap-1">
                        <Settings className="w-3 h-3" /> 策略模型
                    </label>
                    <select 
                        value={strategy}
                        onChange={(e) => setStrategy(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2 text-sm text-gray-200 outline-none focus:border-[#D4AF37]"
                    >
                        <option value="ma_cross">双均线金叉策略 (MA5/MA20)</option>
                        <option value="rsi_oversold">RSI超卖反弹策略</option>
                        <option value="boll_break">布林带突破策略</option>
                        <option value="turtle">海龟交易法则 (简化版)</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs text-gray-400 flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" /> 回测周期
                    </label>
                    <select className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2 text-sm text-gray-200 outline-none focus:border-[#D4AF37]">
                        <option>近 1 年</option>
                        <option>近 3 年</option>
                        <option>近 5 年</option>
                        <option>今年以来 (YTD)</option>
                    </select>
                </div>
            </div>

            {/* Action */}
            <button 
                onClick={runBacktest}
                disabled={isRunning}
                className={cn(
                    "w-full py-3 rounded-lg font-bold text-[#1E293B] flex items-center justify-center gap-2 transition-all shadow-lg",
                    isRunning ? "bg-gray-600 cursor-not-allowed" : "bg-[#D4AF37] hover:bg-[#b8962e] shadow-[#D4AF37]/20"
                )}
            >
                {isRunning ? (
                    <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> 正在回测历史数据...
                    </>
                ) : (
                    <>
                        <Play className="w-4 h-4" /> 开始回测
                    </>
                )}
            </button>

            {/* Results */}
            {result && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 text-center">
                            <div className="text-xs text-gray-500 mb-1">区间收益率</div>
                            <div className={cn("text-2xl font-bold font-mono", Number(result.totalReturn) > 0 ? "text-red-500" : "text-green-500")}>
                                {Number(result.totalReturn) > 0 ? '+' : ''}{result.totalReturn}%
                            </div>
                        </div>
                        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 text-center">
                            <div className="text-xs text-gray-500 mb-1">胜率</div>
                            <div className="text-2xl font-bold text-[#D4AF37] font-mono">{result.winRate}%</div>
                        </div>
                        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 text-center">
                            <div className="text-xs text-gray-500 mb-1">最大回撤</div>
                            <div className="text-2xl font-bold text-gray-200 font-mono">{result.maxDrawdown}%</div>
                        </div>
                    </div>

                    <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50 h-[150px] flex items-end justify-between px-2 gap-1">
                        {/* Mock Equity Curve Chart */}
                        {result.equityCurve.map((val: number, i: number) => (
                            <div 
                                key={i}
                                className="bg-[#D4AF37]/20 border-t-2 border-[#D4AF37] w-full relative group"
                                style={{ height: `${(val / 15000) * 100}%` }}
                            >
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-900 text-[10px] text-gray-300 p-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none">
                                    {val.toFixed(0)}
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-gray-500 bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
                        <AlertCircle className="w-4 h-4 text-blue-400" />
                        <span>回测结论：该策略在当前标的上表现{Number(result.totalReturn) > 10 ? '优异' : '一般'}，建议{Number(result.totalReturn) > 10 ? '保持关注' : '优化参数'}。</span>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}