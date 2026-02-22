'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, Shield, Activity, FileText, Layers, TrendingUp, Users } from 'lucide-react';
import useSWR from 'swr';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface SectorAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  name: string;
}

const SECTOR_ROLES = [
  '宏观策略师', '产业链研究员', '政策解读专家',
  '北向资金追踪师', '游资席位解码员', '市场情绪分析师',
  '行业估值专家', '板块轮动猎手', '系统性风险预警员'
];

export function SectorAnalysisModal({ isOpen, onClose, code, name }: SectorAnalysisModalProps) {
  const [step, setStep] = useState<'idle' | 'scanning' | 'generating' | 'done'>('idle');
  const [currentRole, setCurrentRole] = useState('');
  const [progress, setProgress] = useState(0);

  // Fetch data
  const { data: report } = useSWR(
    step === 'generating' || step === 'done' ? `/api/market/sector/analysis?code=${code}&name=${encodeURIComponent(name)}` : null,
    (url) => fetch(url).then(res => res.json()),
    {
      revalidateOnFocus: false,
      onSuccess: () => {
        setTimeout(() => setStep('done'), 1000);
      }
    }
  );

  useEffect(() => {
    if (isOpen && step === 'idle') {
      setStep('scanning');
      let roleIdx = 0;
      const interval = setInterval(() => {
        if (roleIdx >= SECTOR_ROLES.length) {
          clearInterval(interval);
          setStep('generating');
          return;
        }
        setCurrentRole(SECTOR_ROLES[roleIdx]);
        setProgress(((roleIdx + 1) / SECTOR_ROLES.length) * 100);
        roleIdx++;
      }, 200);
      return () => clearInterval(interval);
    }
  }, [isOpen, step]);

  // Reset state on close
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setStep('idle');
        setProgress(0);
      }, 300);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-4xl bg-[#1E293B] rounded-2xl shadow-2xl border border-[#D4AF37]/30 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0F172A]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D4AF37]/10 rounded-full flex items-center justify-center border border-[#D4AF37]/30">
               <Layers className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                  板块深度分析报告
                  <span className="text-sm font-normal text-gray-400 bg-gray-800 px-2 py-0.5 rounded">
                    {name}
                  </span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">32角色矩阵 · 行业/资金/政策全景扫描</p>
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
        <div className="flex-1 overflow-y-auto p-6 relative">
            
            {/* Loading / Scanning State */}
            {step !== 'done' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1E293B] z-10">
                    <div className="w-64 h-64 relative mb-8">
                        {/* 扫描动画圈 */}
                        <div className="absolute inset-0 border-4 border-[#D4AF37]/20 rounded-full animate-pulse"></div>
                        <div className="absolute inset-0 border-t-4 border-[#D4AF37] rounded-full animate-spin"></div>
                        <div className="absolute inset-4 bg-[#0F172A] rounded-full flex items-center justify-center flex-col">
                            <span className="text-4xl font-bold text-[#D4AF37]">{Math.round(progress)}%</span>
                            <span className="text-xs text-gray-500 mt-2">分析进度</span>
                        </div>
                    </div>
                    
                    <div className="text-center space-y-2">
                        <h3 className="text-xl font-bold text-gray-200">
                            {step === 'scanning' ? '正在调用行业专家角色...' : '正在生成板块综合报告...'}
                        </h3>
                        <p className="text-[#D4AF37] animate-pulse">
                            {step === 'scanning' ? `正在连线：${currentRole}` : '正在整合宏观、资金与情绪数据...'}
                        </p>
                    </div>
                </div>
            )}

            {/* Report Content */}
            {step === 'done' && report && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* 1. 综合结论 */}
                    <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] p-6 rounded-xl border border-gray-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Shield className="w-32 h-32 text-[#D4AF37]" />
                        </div>
                        <div className="flex gap-8 relative z-10">
                            <div className="text-center px-4 border-r border-gray-700 min-w-[120px]">
                                <div className="text-sm text-gray-400 mb-1">板块景气度</div>
                                <div className="text-5xl font-bold text-[#D4AF37]">{report.overall.score}</div>
                                <div className="mt-2 text-xs bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-0.5 rounded">
                                    {report.overall.rating}星推荐
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <h3 className="text-lg font-bold text-gray-100">核心投资逻辑</h3>
                                    <span className={cn(
                                        "text-xs font-bold px-2 py-0.5 rounded border",
                                        report.overall.riskLevel.includes('低') ? "text-green-400 border-green-400/30 bg-green-400/10" :
                                        report.overall.riskLevel.includes('中') ? "text-orange-400 border-orange-400/30 bg-orange-400/10" :
                                        "text-red-400 border-red-400/30 bg-red-400/10"
                                    )}>
                                        {report.overall.riskLevel}
                                    </span>
                                </div>
                                <p className="text-gray-300 leading-relaxed text-sm">
                                    {report.overall.summary}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* 2. 四维深度拆解 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {report.dimensions.map((dim: any, idx: number) => (
                            <div key={idx} className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50 hover:border-[#D4AF37]/30 transition-colors">
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="font-bold text-gray-200 flex items-center gap-2">
                                        <div className="w-1.5 h-4 bg-[#D4AF37] rounded-full"></div>
                                        {dim.name}
                                    </h4>
                                    <span className={cn(
                                        "text-sm font-bold",
                                        dim.score >= 80 ? "text-red-500" : dim.score >= 60 ? "text-[#D4AF37]" : "text-green-500"
                                    )}>{dim.score}分</span>
                                </div>
                                <p className="text-xs text-gray-400 mb-3 min-h-[40px] leading-relaxed">{dim.analysis}</p>
                                <div className="flex flex-wrap gap-2">
                                    {dim.roles.map((role: string) => (
                                        <span key={role} className="text-[10px] bg-gray-700/50 text-gray-400 px-2 py-0.5 rounded border border-gray-600/30 flex items-center gap-1">
                                            <Users className="w-3 h-3 opacity-70" />
                                            {role}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 3. 策略与龙头 */}
                    <div className="grid grid-cols-3 gap-4">
                        {/* 策略建议 */}
                        <div className="col-span-2 bg-[#1E293B] border border-[#D4AF37]/30 rounded-xl p-5 shadow-lg shadow-[#D4AF37]/5">
                            <h3 className="text-lg font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
                                <Activity className="w-5 h-5" /> 32角色·共识建议
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-800/50 rounded-lg p-3">
                                    <div className="text-xs text-gray-500 mb-1">操作策略</div>
                                    <div className="font-bold text-gray-200">{report.advice.strategy}</div>
                                </div>
                                <div className="bg-gray-800/50 rounded-lg p-3">
                                    <div className="text-xs text-gray-500 mb-1">安全买点</div>
                                    <div className="font-bold text-red-500">{report.advice.buyPoint}</div>
                                </div>
                                <div className="bg-gray-800/50 rounded-lg p-3">
                                    <div className="text-xs text-gray-500 mb-1">风险控制</div>
                                    <div className="font-bold text-green-500">{report.advice.sellPoint}</div>
                                </div>
                                <div className="bg-gray-800/50 rounded-lg p-3">
                                    <div className="text-xs text-gray-500 mb-1">止损位</div>
                                    <div className="font-bold text-gray-400">{report.advice.stopLoss}</div>
                                </div>
                            </div>
                        </div>

                        {/* 核心龙头 */}
                        <div className="col-span-1 bg-[#1E293B] border border-gray-700 rounded-xl p-5">
                            <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-red-500" /> 核心关注
                            </h3>
                            <div className="space-y-3">
                                {report.topStocks.map((stock: any, i: number) => (
                                    <div key={i} className="bg-gray-800/30 p-3 rounded-lg border border-gray-700/50">
                                        <div className="font-bold text-[#D4AF37] text-sm mb-1">{stock.name}</div>
                                        <div className="text-[10px] text-gray-400">{stock.reason}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-4 text-[10px] text-gray-500 text-center pb-4">
                        免责声明：本报告由AI算法自动生成，仅供参考，不作为投资依据。市场有风险，投资需谨慎。
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}