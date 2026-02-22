'use client';

import React from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SmartScreener } from '@/components/SmartScreener';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AnalysisPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-gray-100 font-sans selection:bg-[#D4AF37] selection:text-[#1E293B]">
      <Header />

      <main className="pt-24 px-6 pb-12 max-w-[1600px] mx-auto space-y-6">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" /> 返回首页
            </Link>
            <span className="text-gray-700">/</span>
            <span className="text-gray-300 font-bold">深度分析与选股</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Screener (Main Content) */}
            <div className="lg:col-span-12">
                <SmartScreener />
            </div>
        </div>

        {/* Strategy Description Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-[#1E293B] p-6 rounded-xl border border-gray-700 hover:border-[#D4AF37]/50 transition-colors group">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <span className="text-xl">💎</span>
                </div>
                <h3 className="text-lg font-bold text-gray-200 mb-2">低估值蓝筹策略</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    基于“32角色·价值投资分析师”模型，筛选市盈率(PE)低于行业平均水平30%以上，且股息率高于银行理财收益的优质白马股。
                </p>
            </div>
            <div className="bg-[#1E293B] p-6 rounded-xl border border-gray-700 hover:border-[#D4AF37]/50 transition-colors group">
                <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <span className="text-xl">🚀</span>
                </div>
                <h3 className="text-lg font-bold text-gray-200 mb-2">高成长潜力策略</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    基于“32角色·行业首席研究员”模型，锁定未来3年净利润复合增长率(CAGR)超过30%，且PEG小于1的戴维斯双击潜力股。
                </p>
            </div>
            <div className="bg-[#1E293B] p-6 rounded-xl border border-gray-700 hover:border-[#D4AF37]/50 transition-colors group">
                <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <span className="text-xl">⚡</span>
                </div>
                <h3 className="text-lg font-bold text-gray-200 mb-2">短线资金博弈策略</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                    基于“32角色·盘口交易分析师”模型，实时监控主力资金大单流入，结合龙虎榜机构席位动向，捕捉短线爆发点。
                </p>
            </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}