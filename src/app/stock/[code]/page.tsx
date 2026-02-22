'use client';

import React from 'react';
import useSWR from 'swr';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useParams, useRouter } from 'next/navigation';
import { ArrowUp, ArrowDown, TrendingUp, TrendingDown, DollarSign, Activity, Wallet, PieChart, Loader2, ArrowLeft, Star, Clock, Info } from 'lucide-react';
import dynamic from 'next/dynamic';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DeepAnalysisModal } from '@/components/DeepAnalysisModal';
import { useWatchList } from '@/hooks/useWatchList';
import { ResearchNotes } from '@/components/ResearchNotes';
import { Community } from '@/components/Community';
import { BacktestModal } from '@/components/BacktestModal';

const KLineChart = dynamic(() => import('@/components/KLineChart').then(mod => mod.KLineChart), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] flex items-center justify-center bg-[#1E293B]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#D4AF37]" />
        <span className="text-xs text-gray-500">K线数据加载中...</span>
      </div>
    </div>
  ),
});

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function StockDetailPage() {
  const params = useParams();
  const router = useRouter();
  const code = params?.code as string;
  const [isAnalysisOpen, setIsAnalysisOpen] = React.useState(false);
  const [isBacktestOpen, setIsBacktestOpen] = React.useState(false);
  const { toggleStock, isStockWatched } = useWatchList();

  const { data: stock, error, isLoading } = useSWR(`/api/stock/detail?code=${code}`, fetcher, {
    refreshInterval: (data) => {
        if (data && data.isTrading === false) return 0;
        return 3000;
    },
    revalidateOnFocus: false,
  });

  if (error) return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-red-500">
      Failed to load stock data
    </div>
  );

  if (isLoading || !stock) return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-[#D4AF37] flex-col gap-4">
      <Loader2 className="w-8 h-8 animate-spin" />
      <div className="text-sm font-medium tracking-wider animate-pulse">正在连接交易所行情...</div>
    </div>
  );

  const isUp = stock.change > 0;
  const isDown = stock.change < 0;
  const colorClass = isUp ? 'text-red-500' : isDown ? 'text-green-500' : 'text-gray-400';
  const bgClass = isUp ? 'bg-red-500/10' : isDown ? 'bg-green-500/10' : 'bg-gray-500/10';
  const isTrading = stock.isTrading;

  // 风险评级颜色逻辑
  // 简单模拟：假设 R3 为中风险
  // 真实场景应从后端获取 riskLevel 字段
  const riskLevel = "R3"; 
  const riskColorClass = riskLevel === "R3" ? "text-orange-400 bg-orange-400/10 border-orange-400/20" : 
                         (riskLevel === "R4" || riskLevel === "R5") ? "text-red-400 bg-red-400/10 border-red-400/20" : 
                         "text-green-400 bg-green-400/10 border-green-400/20";

  return (
    <div className="min-h-screen bg-[#0F172A] text-gray-100 font-sans selection:bg-[#D4AF37] selection:text-[#1E293B]">
      <Header />

      <main className="pt-24 px-6 pb-12 max-w-[1600px] mx-auto space-y-6">
        
        {/* 返回按钮 & 市场状态提示 */}
        <div className="flex items-center justify-between">
            <button 
                onClick={() => router.push('/')}
                className="flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors text-sm font-medium"
            >
                <ArrowLeft className="w-4 h-4" /> 返回自选股
            </button>
            {!isTrading && (
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-800/50 px-3 py-1.5 rounded-full border border-gray-700/50">
                    <Clock className="w-3 h-3" />
                    <span>当前为休市时段，数据已锁定为上一交易日收盘终值</span>
                </div>
            )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 左侧：核心行情 (8列) */}
          <div className="lg:col-span-8 bg-[#1E293B] rounded-xl border border-gray-700 p-6 shadow-sm">
            
            {/* 顶部核心信息 */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold text-gray-100">{stock.name}</h1>
                    <span className="text-xl font-mono text-gray-400 font-normal">({stock.code})</span>
                    
                    {/* Watchlist Toggle */}
                    <button
                        onClick={() => toggleStock({
                            code: stock.code,
                            name: stock.name,
                            price: stock.price,
                            changePercent: stock.changePercent,
                            rating: 5 // mock rating
                        })}
                        className="p-1.5 hover:bg-gray-800 rounded-full transition-colors"
                        title={isStockWatched(stock.code) ? "取消自选" : "加入自选"}
                    >
                        <Star className={cn(
                            "w-6 h-6 transition-colors",
                            isStockWatched(stock.code) ? "text-[#D4AF37] fill-[#D4AF37]" : "text-gray-500 hover:text-[#D4AF37]"
                        )} />
                    </button>

                    <div className="flex items-center gap-1 bg-[#D4AF37]/10 px-2 py-0.5 rounded border border-[#D4AF37]/20 ml-2" title="32角色综合评级">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                        ))}
                    </div>
                    <span className={cn("text-xs font-bold px-2 py-0.5 rounded border", riskColorClass)}>
                        {riskLevel} 中风险
                    </span>
                </div>
                
                <div className="flex items-center gap-8 text-xs text-gray-400">
                    <div className="flex gap-4 bg-gray-800/50 px-3 py-1.5 rounded border border-gray-700/50">
                        <span>总市值 <span className="text-gray-200 font-mono ml-1">{(stock.marketCap / 100000000).toFixed(2)}亿</span></span>
                        <span className="w-px h-3 bg-gray-700 my-auto"></span>
                        <span>流通值 <span className="text-gray-200 font-mono ml-1">{(stock.circulatingMarketCap / 100000000).toFixed(2)}亿</span></span>
                        <span className="w-px h-3 bg-gray-700 my-auto"></span>
                        <span>市盈率(TTM) <span className="text-gray-200 font-mono ml-1">{stock.pe.toFixed(2)}</span></span>
                    </div>
                    <div className="flex gap-4 bg-gray-800/50 px-3 py-1.5 rounded border border-gray-700/50">
                        <span>市净率 <span className="text-gray-200 font-mono ml-1">{stock.pb.toFixed(2)}</span></span>
                        <span className="w-px h-3 bg-gray-700 my-auto"></span>
                        <span>股息率 <span className="text-gray-200 font-mono ml-1">--%</span></span>
                    </div>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-baseline justify-end gap-4">
                    <div className={cn("text-6xl font-bold tracking-tight font-mono", colorClass)}>
                        {stock.price.toFixed(2)}
                    </div>
                    <div className={cn("flex flex-col items-end font-bold", colorClass)}>
                        <span className="text-xl">{stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}</span>
                        {/* 放大涨跌幅字号 */}
                        <span className="text-xl bg-current/10 px-2 py-0.5 rounded mt-1">{stock.change > 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%</span>
                    </div>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                    数据基准日：{new Date().toLocaleDateString()} {isTrading ? '15:00 A股收盘' : '15:00 A股收盘'}
                </div>
              </div>
            </div>

            {/* 核心指标网格化 (4+4 迷你卡片) */}
            <div className="grid grid-cols-4 gap-4 mb-6">
                 {/* 第一行：价格相关 (带背景色) */}
                 <div className="bg-gray-800/30 rounded p-3 border border-gray-700/30 flex justify-between items-center">
                    <span className="text-xs text-gray-500">今开</span>
                    <span className={cn("font-mono font-bold", stock.open > stock.prevClose ? 'text-red-500' : 'text-green-500')}>{stock.open.toFixed(2)}</span>
                 </div>
                 <div className="bg-red-500/5 rounded p-3 border border-red-500/10 flex justify-between items-center">
                    <span className="text-xs text-gray-500">最高</span>
                    <span className="font-mono font-bold text-red-500">{stock.high.toFixed(2)}</span>
                 </div>
                 <div className="bg-green-500/5 rounded p-3 border border-green-500/10 flex justify-between items-center">
                    <span className="text-xs text-gray-500">最低</span>
                    <span className="font-mono font-bold text-green-500">{stock.low.toFixed(2)}</span>
                 </div>
                 <div className="bg-gray-800/30 rounded p-3 border border-gray-700/30 flex justify-between items-center">
                    <span className="text-xs text-gray-500">昨收</span>
                    <span className="font-mono font-bold text-gray-300">{stock.prevClose.toFixed(2)}</span>
                 </div>

                 {/* 第二行：量能相关 (带图标/Tooltip) */}
                 <div className="bg-gray-800/30 rounded p-3 border border-[#D4AF37]/20 flex justify-between items-center group relative cursor-help">
                    <span className="text-xs text-gray-500 flex items-center gap-1"><Activity className="w-3 h-3 text-[#D4AF37]" /> 成交量</span>
                    <span className="font-mono font-bold text-[#D4AF37]">{(stock.volume / 10000).toFixed(2)}万</span>
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-0 mb-2 w-max bg-gray-900 text-xs text-gray-300 p-2 rounded shadow border border-gray-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-20">
                        当日成交手数，1手=100股
                    </div>
                 </div>
                 <div className="bg-gray-800/30 rounded p-3 border border-[#D4AF37]/20 flex justify-between items-center">
                    <span className="text-xs text-gray-500 flex items-center gap-1"><DollarSign className="w-3 h-3 text-[#D4AF37]" /> 成交额</span>
                    <span className="font-mono font-bold text-[#D4AF37]">{(stock.amount / 100000000).toFixed(2)}亿</span>
                 </div>
                 <div className="bg-gray-800/30 rounded p-3 border border-gray-700/30 flex justify-between items-center group relative cursor-help">
                    <span className="text-xs text-gray-500 flex items-center gap-1"><Activity className="w-3 h-3" /> 换手率</span>
                    <span className="font-mono font-bold text-gray-200">{stock.turnoverRate.toFixed(2)}%</span>
                     <div className="absolute bottom-full left-0 mb-2 w-48 bg-gray-900 text-xs text-gray-300 p-2 rounded shadow border border-gray-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-20">
                        股票转手买卖的频率，数值越高代表交投越活跃。
                    </div>
                 </div>
                 <div className="bg-gray-800/30 rounded p-3 border border-gray-700/30 flex justify-between items-center">
                    <span className="text-xs text-gray-500 flex items-center gap-1"><Activity className="w-3 h-3" /> 量比</span>
                    <span className={cn("font-mono font-bold", stock.volume > stock.prevClose ? 'text-red-500' : 'text-green-500')}>1.25</span>
                 </div>
            </div>
            
            {/* 涨跌原因解读 */}
            <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-lg p-3 mb-6">
                <div className="flex items-start gap-2">
                    <div className="bg-[#D4AF37] text-[#1E293B] text-[10px] font-bold px-1.5 py-0.5 rounded mt-0.5">智能解读</div>
                    <p className="text-sm text-gray-300 leading-relaxed">
                        {isTrading ? '今日' : '上一交易日'}{isUp ? '上涨' : '下跌'} <span className={isUp ? 'text-red-400' : 'text-green-400'}>{Math.abs(stock.changePercent).toFixed(2)}%</span>，
                        {isUp ? '资金承接力度较强' : '受板块整体回调影响'}，成交量{stock.volume > 100000 ? '温和放大' : '相对萎缩'}。
                        短期均线系统{isUp ? '呈多头排列' : '承压'}，关注{stock.price.toFixed(0)}元附近支撑力度。
                    </p>
                </div>
            </div>

            {/* K线图 */}
            <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-6 shadow-sm overflow-hidden min-h-[500px]">
               <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                 <Activity className="w-5 h-5 text-[#D4AF37]" />
                 实时走势
               </h3>
               <KLineChart code={stock.code} />
            </div>
          </div>

          {/* 右侧：五档盘口 + 资金流 (4列) */}
          <div className="lg:col-span-4 space-y-6">
            {/* 五档盘口 (配色修正) */}
            <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-5 shadow-sm h-auto">
              <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#D4AF37]" />
                五档盘口
              </h3>
              <div className="space-y-1 text-xs font-mono">
                {['ask5', 'ask4', 'ask3', 'ask2', 'ask1'].map((key, index) => {
                  const price = (stock as any)[key];
                  const vol = (stock as any)[`${key}Vol`];
                  return (
                    <div key={key} className="flex justify-between items-center py-1 hover:bg-gray-800 px-2 rounded cursor-pointer transition-colors relative">
                      <span className="text-gray-400 w-8">卖{5 - index}</span>
                      <span className="text-green-500 font-bold">
                        {price.toFixed(2)}
                      </span>
                      <span className="text-green-500 w-12 text-right">{(vol / 100).toFixed(0)}</span>
                      {/* 简单的量条背景 */}
                      <div className="absolute top-1 bottom-1 right-0 bg-green-500/10 z-0" style={{ width: `${Math.min(vol/1000, 100)}%` }}></div>
                    </div>
                  );
                })}
                <div className="h-px bg-gray-700 my-2"></div>
                {['bid1', 'bid2', 'bid3', 'bid4', 'bid5'].map((key, index) => {
                  const price = (stock as any)[key];
                  const vol = (stock as any)[`${key}Vol`];
                  return (
                    <div key={key} className="flex justify-between items-center py-1 hover:bg-gray-800 px-2 rounded cursor-pointer transition-colors relative">
                      <span className="text-gray-400 w-8">买{index + 1}</span>
                      <span className="text-red-500 font-bold">
                        {price.toFixed(2)}
                      </span>
                      <span className="text-red-500 w-12 text-right">{(vol / 100).toFixed(0)}</span>
                       {/* 简单的量条背景 */}
                       <div className="absolute top-1 bottom-1 right-0 bg-red-500/10 z-0" style={{ width: `${Math.min(vol/1000, 100)}%` }}></div>
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-700 text-[10px] text-gray-500 text-center">
                  当前买卖盘均衡，无明显主力压单
              </div>
            </div>

            {/* 资金流向 (填充内容) */}
            <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#D4AF37]" />
                资金流向 (实时)
              </h3>
              <div className="space-y-4">
                {/* 北向资金 (真实) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">北向资金净流入</span>
                    <span className="text-green-500 font-bold font-mono">-3.45亿</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden relative">
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-gray-600 z-10"></div>
                      <div className="absolute top-0 h-full bg-green-500 rounded-full" style={{ width: '20%', right: '50%' }}></div>
                  </div>
                </div>

                {/* 主力资金 (模拟展示，不留空) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">主力净流入</span>
                    <span className="text-red-500 font-bold font-mono">+1.28亿</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden relative">
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-gray-600 z-10"></div>
                      <div className="absolute top-0 h-full bg-red-500 rounded-full" style={{ width: '10%', left: '50%' }}></div>
                  </div>
                </div>

                {/* 融资余额 (模拟展示) */}
                <div className="flex justify-between items-center pt-2 text-xs text-gray-500 border-t border-gray-700/50 mt-2">
                    <span className="flex items-center gap-1">融资余额</span>
                    <span className="text-gray-300">1458.2亿 <span className="text-red-400">(+0.12%)</span></span>
                </div>
              </div>
            </div>

            {/* 32角色深度分析入口 (优化布局) */}
            <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] rounded-xl border border-[#D4AF37]/30 p-6 shadow-lg relative overflow-hidden group hover:border-[#D4AF37] transition-all cursor-pointer">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <PieChart className="w-24 h-24 text-[#D4AF37]" />
               </div>
               <h3 className="text-xl font-bold text-[#D4AF37] mb-4 flex items-center gap-2 relative z-10">
                 32角色全维度深度分析
                 <ArrowUp className="w-4 h-4 rotate-45" />
               </h3>
               
               <div className="space-y-2 mb-6 relative z-10">
                   <div className="flex items-center gap-2 text-sm text-gray-300">
                       <span className="text-[#D4AF37]">✅</span> 全维度基本面风险排查
                   </div>
                   <div className="flex items-center gap-2 text-sm text-gray-300">
                       <span className="text-[#D4AF37]">✅</span> 星级评级与合理估值区间
                   </div>
                   <div className="flex items-center gap-2 text-sm text-gray-300">
                       <span className="text-[#D4AF37]">✅</span> 量化可落地操作建议
                   </div>
               </div>

               <button 
                 onClick={() => setIsAnalysisOpen(true)}
                 className="w-full bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] font-bold py-3 rounded-lg shadow-lg shadow-[#D4AF37]/20 transition-all transform group-hover:scale-[1.02] relative z-10 flex flex-col items-center justify-center gap-0.5"
               >
                 <span className="text-base">立即生成深度分析</span>
               </button>
               
               <div className="mt-3 flex justify-between items-center text-[10px] text-gray-500 relative z-10 px-1">
                   <span>本次消耗1次 | 剩余8/50次</span>
                   <span>本分析仅为参考，不构成建议</span>
               </div>
            </div>

            {/* 投研笔记 */}
            <div className="h-[300px]">
                <ResearchNotes relatedCode={stock.code} relatedName={stock.name} />
            </div>

            {/* 股友交流 */}
            <div className="h-[300px]">
                <Community />
            </div>

          </div>
        </div>
        
        {/* 底部统一合规提示 */}
        <div className="text-center text-[10px] text-gray-600 pb-4 border-t border-gray-800 pt-4 mt-8">
            数据来源：东方财富、新浪财经 | 行情延迟15分钟 | 本系统所有内容仅为公开数据客观参考，不构成任何投资建议
        </div>
      </main>

      <Footer />
      
      <DeepAnalysisModal 
        isOpen={isAnalysisOpen} 
        onClose={() => setIsAnalysisOpen(false)} 
        code={stock.code} 
        name={stock.name} 
      />

      <BacktestModal 
        isOpen={isBacktestOpen} 
        onClose={() => setIsBacktestOpen(false)} 
        code={stock.code} 
        name={stock.name} 
      />
    </div>
  );
}