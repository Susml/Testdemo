'use client';

import React from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ArrowLeft, ShieldCheck, Target, TrendingUp, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function AdvicePage() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-gray-100 font-sans selection:bg-[#D4AF37] selection:text-[#1E293B]">
      <Header />

      <main className="pt-24 px-6 pb-12 max-w-[1600px] mx-auto space-y-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" /> 返回首页
            </Link>
            <span className="text-gray-700">/</span>
            <span className="text-gray-300 font-bold">投资建议与策略</span>
        </div>

        {/* Hero Section */}
        <div className="bg-gradient-to-r from-[#1E293B] to-[#0F172A] p-8 rounded-2xl border border-gray-700 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <Target className="w-64 h-64 text-[#D4AF37]" />
            </div>
            <div className="relative z-10 max-w-2xl">
                <h1 className="text-3xl font-bold text-gray-100 mb-4 flex items-center gap-3">
                    32角色·全维度投资策略日报
                    <span className="text-xs bg-[#D4AF37] text-[#1E293B] px-2 py-1 rounded font-bold">今日更新</span>
                </h1>
                <p className="text-gray-400 leading-relaxed mb-6">
                    综合宏观经济分析师、行业首席研究员、量化交易策略师等32位虚拟角色的交叉验证结论，为您提供最具操作价值的市场研判。
                </p>
                <div className="flex gap-4">
                    <div className="bg-gray-800/50 px-4 py-2 rounded border border-gray-700/50 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-red-500" />
                        <span className="text-sm text-gray-300">市场情绪：<span className="text-red-400 font-bold">偏多头</span></span>
                    </div>
                    <div className="bg-gray-800/50 px-4 py-2 rounded border border-gray-700/50 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-gray-300">建议仓位：<span className="text-green-400 font-bold">6-7成</span></span>
                    </div>
                </div>
            </div>
        </div>

        {/* Strategy Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Conservative */}
            <div className="bg-[#1E293B] rounded-xl border border-gray-700 overflow-hidden hover:border-green-500/50 transition-all group">
                <div className="bg-green-500/10 p-4 border-b border-green-500/10 flex justify-between items-center">
                    <h3 className="font-bold text-green-400 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5" /> 稳健型组合
                    </h3>
                    <span className="text-xs text-green-500/80 bg-green-500/10 px-2 py-0.5 rounded">低风险</span>
                </div>
                <div className="p-6 space-y-4">
                    <div className="text-sm text-gray-300">
                        <span className="text-gray-500 block text-xs mb-1">核心逻辑</span>
                        以高股息蓝筹股为底仓，配置部分可转债，追求绝对收益，抗跌性强。
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs border-b border-gray-700 pb-2">
                            <span className="text-gray-400">预期年化</span>
                            <span className="font-mono font-bold text-green-400">6% - 10%</span>
                        </div>
                        <div className="flex justify-between text-xs border-b border-gray-700 pb-2">
                            <span className="text-gray-400">最大回撤</span>
                            <span className="font-mono font-bold text-gray-300">Control &lt; 5%</span>
                        </div>
                    </div>
                    <button className="w-full py-2 bg-gray-800 hover:bg-green-500/20 text-green-400 border border-green-500/30 rounded text-sm font-bold transition-colors">
                        查看持仓建议
                    </button>
                </div>
            </div>

            {/* Balanced */}
            <div className="bg-[#1E293B] rounded-xl border border-gray-700 overflow-hidden hover:border-[#D4AF37]/50 transition-all group scale-105 shadow-xl shadow-[#D4AF37]/5 z-10">
                <div className="bg-[#D4AF37]/10 p-4 border-b border-[#D4AF37]/10 flex justify-between items-center">
                    <h3 className="font-bold text-[#D4AF37] flex items-center gap-2">
                        <Target className="w-5 h-5" /> 平衡型组合
                    </h3>
                    <span className="text-xs text-[#D4AF37]/80 bg-[#D4AF37]/10 px-2 py-0.5 rounded">中风险 · 推荐</span>
                </div>
                <div className="p-6 space-y-4">
                    <div className="text-sm text-gray-300">
                        <span className="text-gray-500 block text-xs mb-1">核心逻辑</span>
                        “核心资产+景气赛道”均衡配置，既有蓝筹护城河，又有成长股弹性。
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs border-b border-gray-700 pb-2">
                            <span className="text-gray-400">预期年化</span>
                            <span className="font-mono font-bold text-[#D4AF37]">15% - 25%</span>
                        </div>
                        <div className="flex justify-between text-xs border-b border-gray-700 pb-2">
                            <span className="text-gray-400">最大回撤</span>
                            <span className="font-mono font-bold text-gray-300">Control &lt; 15%</span>
                        </div>
                    </div>
                    <button className="w-full py-2 bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] rounded text-sm font-bold transition-colors shadow-lg shadow-[#D4AF37]/20">
                        查看持仓建议
                    </button>
                </div>
            </div>

            {/* Aggressive */}
            <div className="bg-[#1E293B] rounded-xl border border-gray-700 overflow-hidden hover:border-red-500/50 transition-all group">
                <div className="bg-red-500/10 p-4 border-b border-red-500/10 flex justify-between items-center">
                    <h3 className="font-bold text-red-400 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" /> 进取型组合
                    </h3>
                    <span className="text-xs text-red-500/80 bg-red-500/10 px-2 py-0.5 rounded">高风险</span>
                </div>
                <div className="p-6 space-y-4">
                    <div className="text-sm text-gray-300">
                        <span className="text-gray-500 block text-xs mb-1">核心逻辑</span>
                        聚焦科技前沿（AI、低空经济）与短线热点题材，博取超额收益，波动较大。
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs border-b border-gray-700 pb-2">
                            <span className="text-gray-400">预期年化</span>
                            <span className="font-mono font-bold text-red-400">30% +</span>
                        </div>
                        <div className="flex justify-between text-xs border-b border-gray-700 pb-2">
                            <span className="text-gray-400">最大回撤</span>
                            <span className="font-mono font-bold text-gray-300">可能 > 20%</span>
                        </div>
                    </div>
                    <button className="w-full py-2 bg-gray-800 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded text-sm font-bold transition-colors">
                        查看持仓建议
                    </button>
                </div>
            </div>
        </div>

        {/* Risk Warning */}
        <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
            <div className="text-xs text-gray-500 leading-relaxed">
                <p className="font-bold mb-1">风险提示：</p>
                本页面提供的所有投资建议仅供参考，不构成任何买卖依据。股市有风险，投资需谨慎。请根据自身风险承受能力独立决策。
                32角色分析系统基于历史数据和量化模型，无法完全预测未来市场波动。
            </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}