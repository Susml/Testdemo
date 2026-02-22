'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import Header from '@/components/Header';
import { MarketIndexCard } from '@/components/MarketIndexCard';
import { SectorRank } from '@/components/SectorRank';
import { MarketDistribution } from '@/components/MarketDistribution';
import { WatchList } from '@/components/WatchList';
import { CapitalFlow } from '@/components/CapitalFlow';
import { HotStocks } from '@/components/HotStocks';
import { AnalysisHistory } from '@/components/AnalysisHistory';
import { AlertCenter } from '@/components/AlertCenter';
import { Footer } from '@/components/Footer';
import { SectorDrawer } from '@/components/SectorDrawer';
import { MarketData } from '@/app/api/market/route';
import { Loader2, AlertCircle } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Home() {
  const [isSectorDrawerOpen, setIsSectorDrawerOpen] = useState(false);
  const [sectorDrawerInitialCode, setSectorDrawerCode] = useState<string | null>(null);

  const { data, error, isLoading } = useSWR<MarketData>('/api/market', fetcher, {
    refreshInterval: (data) => (data?.isTrading ? 3000 : 0),
    revalidateOnFocus: true,
  });

  const handleOpenSector = (code?: string) => {
    setSectorDrawerCode(code || null);
    setIsSectorDrawerOpen(true);
  };

  if (error) return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-red-500 flex-col gap-4">
      <div className="text-xl font-bold">Failed to load market data</div>
      <button onClick={() => window.location.reload()} className="px-4 py-2 bg-gray-800 rounded-lg text-gray-300 hover:text-white transition-colors">Retry</button>
    </div>
  );
  
  if (isLoading || !data) return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-[#D4AF37] flex-col gap-4">
      <Loader2 className="w-8 h-8 animate-spin" />
      <div className="text-sm font-medium tracking-wider animate-pulse">正在连接交易所数据源...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0F172A] text-gray-100 font-sans selection:bg-[#D4AF37] selection:text-[#1E293B]">
      <Header />

      <main className="pt-20 px-4 md:px-6 pb-12 max-w-[1600px] mx-auto space-y-6">
        
        {/* 休市提示条 */}
        {data && !data.isTrading && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 flex items-center gap-3 text-sm text-gray-400">
            <AlertCircle className="w-4 h-4 text-gray-500" />
            <span>当前为A股休市时段，数据为上一交易日收盘终值，下一个交易日9:30开盘后自动刷新。</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* 左侧区域：我的自选 (20%) */}
          <aside className="lg:col-span-3 lg:sticky lg:top-20 h-auto self-start space-y-6">
            <WatchList 
                initialStocks={data.watchList} 
                onOpenSector={(sector) => handleOpenSector(sector.code)}
            />
          </aside>

          {/* 中间区域：大盘与核心数据 (50%) */}
          <section className="lg:col-span-6 space-y-6">
            {/* 大盘指数 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.indices.map((index) => (
                <MarketIndexCard
                  key={index.code}
                  {...index}
                />
              ))}
            </div>

            {/* 市场情绪 + 资金流向 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MarketDistribution
                up={data.distribution.up}
                down={data.distribution.down}
                flat={data.distribution.flat}
                limitUp={data.distribution.limitUp}
                limitDown={data.distribution.limitDown}
              />
              <CapitalFlow {...data.capitalFlow} />
            </div>

            {/* 热门与新手关注 */}
            <HotStocks hotStocks={data.hotStocks} newbieStocks={data.newbieStocks} />
          </section>

          {/* 右侧区域：个性化中心 (30%) */}
          <aside className="lg:col-span-3 space-y-6">
             <SectorRank sectors={data.sectors} onOpen={handleOpenSector} />
             <AnalysisHistory records={data.analysisHistory} />
             <AlertCenter />
          </aside>

        </div>
      </main>

      <SectorDrawer 
        isOpen={isSectorDrawerOpen} 
        onClose={() => setIsSectorDrawerOpen(false)}
        initialSectorCode={sectorDrawerInitialCode}
      />

      <Footer />
    </div>
  );
}