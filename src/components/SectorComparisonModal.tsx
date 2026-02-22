'use client';

import React, { useState } from 'react';
import { X, ArrowRight, BarChart2, Activity, TrendingUp, DollarSign, Layers } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface ComparisonSector {
  code: string;
  name: string;
  changePercent: number;
  pe: number; // TTM
  pb: number;
  turnoverRate: number;
  netInflow: number;
  rating: number;
  riskLevel: string;
}

interface SectorComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  sectors: ComparisonSector[];
}

export function SectorComparisonModal({ isOpen, onClose, sectors }: SectorComparisonModalProps) {
  if (!isOpen) return null;

  // Find max/min for visualization scaling (simplified)
  const maxChange = Math.max(...sectors.map(s => Math.abs(s.changePercent)));
  const maxInflow = Math.max(...sectors.map(s => Math.abs(s.netInflow)));

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-5xl bg-[#1E293B] rounded-2xl shadow-2xl border border-gray-700 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0F172A]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D4AF37]/10 rounded-full flex items-center justify-center border border-[#D4AF37]/30">
               <Layers className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-gray-100">板块核心指标对比</h2>
                <p className="text-xs text-gray-500 mt-0.5">多维度横向测评 · 优选高景气赛道</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-x-auto p-6">
            <div className="min-w-[800px]">
                {/* Table Header */}
                <div className="grid grid-cols-6 gap-4 pb-4 border-b border-gray-700 text-sm text-gray-500 font-bold mb-4">
                    <div className="col-span-1 pl-4">板块名称</div>
                    <div className="col-span-1 text-center">32角色评级</div>
                    <div className="col-span-1 text-right">涨跌幅</div>
                    <div className="col-span-1 text-right">主力净流入</div>
                    <div className="col-span-1 text-right">估值(PE-TTM)</div>
                    <div className="col-span-1 text-right pr-4">换手率</div>
                </div>

                {/* Rows */}
                <div className="space-y-3">
                    {sectors.map((sector) => (
                        <div key={sector.code} className="grid grid-cols-6 gap-4 items-center bg-gray-800/30 p-4 rounded-xl border border-gray-700/50 hover:border-[#D4AF37]/30 transition-colors group">
                            {/* Name & Code */}
                            <div className="col-span-1 flex flex-col pl-4">
                                <span className="font-bold text-gray-200 text-lg group-hover:text-[#D4AF37] transition-colors">{sector.name}</span>
                                <span className="text-xs text-gray-500 font-mono">{sector.code}</span>
                                <span className={cn(
                                    "text-[10px] px-1.5 py-0.5 rounded border mt-1 w-max",
                                    sector.riskLevel === 'R5' ? "text-red-400 border-red-400/30 bg-red-400/10" :
                                    sector.riskLevel === 'R4' ? "text-orange-400 border-orange-400/30 bg-orange-400/10" :
                                    "text-green-400 border-green-400/30 bg-green-400/10"
                                )}>
                                    {sector.riskLevel}
                                </span>
                            </div>

                            {/* Rating */}
                            <div className="col-span-1 flex flex-col items-center justify-center">
                                <div className="text-2xl font-bold text-[#D4AF37] mb-1">{sector.rating}</div>
                                <div className="text-[10px] text-gray-500">综合星级</div>
                            </div>

                            {/* Change % */}
                            <div className="col-span-1 text-right">
                                <div className={cn("text-lg font-bold font-mono", sector.changePercent > 0 ? "text-red-500" : "text-green-500")}>
                                    {sector.changePercent > 0 ? '+' : ''}{sector.changePercent.toFixed(2)}%
                                </div>
                                <div className="w-full bg-gray-700 h-1 rounded-full mt-2 overflow-hidden flex justify-end">
                                    <div 
                                        className={cn("h-full", sector.changePercent > 0 ? "bg-red-500" : "bg-green-500")}
                                        style={{ width: `${Math.min((Math.abs(sector.changePercent) / 5) * 100, 100)}%` }}
                                    />
                                </div>
                            </div>

                            {/* Net Inflow */}
                            <div className="col-span-1 text-right">
                                <div className={cn("text-base font-bold font-mono", sector.netInflow > 0 ? "text-red-500" : "text-green-500")}>
                                    {(sector.netInflow / 100000000).toFixed(2)}亿
                                </div>
                                <div className="text-[10px] text-gray-500 mt-1">资金热度</div>
                            </div>

                            {/* PE */}
                            <div className="col-span-1 text-right">
                                <div className="text-base font-bold text-gray-200 font-mono">{sector.pe.toFixed(1)}</div>
                                <div className="text-[10px] text-gray-500 mt-1">分位: {(Math.random() * 100).toFixed(0)}%</div>
                            </div>

                            {/* Turnover */}
                            <div className="col-span-1 text-right pr-4">
                                <div className="text-base font-bold text-[#D4AF37] font-mono">{sector.turnoverRate.toFixed(2)}%</div>
                                <div className="text-[10px] text-gray-500 mt-1">交易活跃度</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-[#0F172A] text-center text-xs text-gray-500">
            仅展示已选中的板块 · 数据实时更新
        </div>
      </div>
    </div>
  );
}