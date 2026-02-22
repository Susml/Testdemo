'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useWatchList } from '@/hooks/useWatchList';
import { WatchList } from '@/components/WatchList';
import { AnalysisHistory } from '@/components/AnalysisHistory';
import { ArrowLeft, User, Crown, Activity, Settings, LogOut, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { stocks: watchListStocks } = useWatchList();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'watchlist' | 'history' | 'settings'>('watchlist');

  // If not logged in, redirect (simple check)
  React.useEffect(() => {
    if (!user) {
        // In a real app, use router.push('/login') or open modal
        // Here we just show a message
    }
  }, [user, router]);

  if (!user) {
      return (
        <div className="min-h-screen bg-[#0F172A] text-gray-100 flex items-center justify-center flex-col gap-4">
            <Header />
            <div className="text-center">
                <h1 className="text-2xl font-bold mb-4">请先登录</h1>
                <p className="text-gray-400 mb-6">登录后查看个人中心</p>
                <Link href="/" className="px-6 py-2 bg-[#D4AF37] text-[#1E293B] rounded font-bold">返回首页</Link>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-gray-100 font-sans selection:bg-[#D4AF37] selection:text-[#1E293B]">
      <Header />

      <main className="pt-24 px-4 md:px-6 pb-12 max-w-[1200px] mx-auto space-y-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" /> 返回首页
            </Link>
            <span className="text-gray-700">/</span>
            <span className="text-gray-300 font-bold">个人中心</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: User Card & Nav */}
            <div className="lg:col-span-3 space-y-6">
                <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-6 flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#b8962e] flex items-center justify-center text-2xl text-[#1E293B] font-bold mb-4 ring-4 ring-[#1E293B] shadow-lg">
                        {user.avatar ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover rounded-full" /> : user.username.substring(0, 2).toUpperCase()}
                    </div>
                    <h2 className="text-xl font-bold text-gray-100 mb-1">{user.username}</h2>
                    <div className="flex items-center gap-1 text-sm text-[#D4AF37] mb-4">
                        <Crown className="w-4 h-4" />
                        <span>{user.vipLevel > 0 ? '尊贵VIP会员' : '普通会员'}</span>
                    </div>
                    
                    <div className="w-full space-y-2 mb-6">
                        <div className="flex justify-between text-xs text-gray-400">
                            <span>深度分析额度</span>
                            <span>{user.analysisQuota.total - user.analysisQuota.used} / {user.analysisQuota.total}</span>
                        </div>
                        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-[#D4AF37]" style={{ width: `${((user.analysisQuota.total - user.analysisQuota.used) / user.analysisQuota.total) * 100}%` }}></div>
                        </div>
                    </div>

                    <button className="w-full py-2 bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] rounded font-bold transition-colors mb-3">
                        立即续费
                    </button>
                    <button 
                        onClick={logout}
                        className="w-full py-2 bg-gray-800 hover:bg-red-900/20 text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500/30 rounded font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <LogOut className="w-4 h-4" /> 退出登录
                    </button>
                </div>

                <nav className="bg-[#1E293B] rounded-xl border border-gray-700 overflow-hidden hidden lg:block">
                    {[
                        { id: 'watchlist', label: '我的自选股', icon: Activity },
                        { id: 'history', label: '分析历史记录', icon: Activity }, // AnalysisHistory reuse icon for now
                        { id: 'settings', label: '账户设置', icon: Settings },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={cn(
                                "w-full text-left px-6 py-4 flex items-center gap-3 transition-colors border-b border-gray-700 last:border-b-0",
                                activeTab === item.id ? "bg-gray-800 text-[#D4AF37] border-l-4 border-l-[#D4AF37]" : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border-l-4 border-l-transparent"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                {/* Mobile Nav Tabs */}
                <div className="lg:hidden flex overflow-x-auto bg-[#1E293B] rounded-xl border border-gray-700 p-1">
                    {[
                        { id: 'watchlist', label: '自选股', icon: Activity },
                        { id: 'history', label: '分析记录', icon: Activity },
                        { id: 'settings', label: '设置', icon: Settings },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={cn(
                                "flex-1 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap px-4",
                                activeTab === item.id ? "bg-[#D4AF37] text-[#1E293B]" : "text-gray-400"
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Right: Content Area */}
            <div className="lg:col-span-9">
                {activeTab === 'watchlist' && (
                    <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-6 min-h-[500px]">
                        <h3 className="text-xl font-bold text-gray-100 mb-6 flex items-center gap-2">
                            <Activity className="w-6 h-6 text-[#D4AF37]" />
                            我的自选股 ({watchListStocks.length})
                        </h3>
                        {/* Reuse WatchList logic but render as table/grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {watchListStocks.map((stock) => (
                                <div 
                                    key={stock.code} 
                                    className="bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-lg p-4 transition-all cursor-pointer group relative overflow-hidden"
                                    onClick={() => router.push(`/stock/${stock.code}`)}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="font-bold text-lg text-gray-200 group-hover:text-[#D4AF37] transition-colors">{stock.name}</div>
                                            <div className="text-xs text-gray-500 font-mono">{stock.code}</div>
                                        </div>
                                        <div className={cn("font-mono font-bold text-lg", stock.changePercent > 0 ? "text-red-500" : "text-green-500")}>
                                            {stock.price.toFixed(2)}
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <div className="flex gap-0.5">
                                            {[...Array(stock.rating || 0)].map((_, i) => (
                                                <Activity key={i} className="w-3 h-3 text-[#D4AF37]" />
                                            ))}
                                        </div>
                                        <span className={cn("font-mono font-bold", stock.changePercent > 0 ? "text-red-500" : "text-green-500")}>
                                            {stock.changePercent > 0 ? '+' : ''}{stock.changePercent}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {watchListStocks.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-500">
                                    暂无自选股，快去添加吧
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'history' && (
                    <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-6 min-h-[500px]">
                        <h3 className="text-xl font-bold text-gray-100 mb-6 flex items-center gap-2">
                            <Activity className="w-6 h-6 text-[#D4AF37]" />
                            近期分析记录
                        </h3>
                        <div className="text-center py-12 text-gray-500">
                            暂无分析记录
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="bg-[#1E293B] rounded-xl border border-gray-700 p-6 min-h-[500px]">
                        <h3 className="text-xl font-bold text-gray-100 mb-6 flex items-center gap-2">
                            <Settings className="w-6 h-6 text-[#D4AF37]" />
                            账户设置
                        </h3>
                        <div className="space-y-6 max-w-md">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">用户名</label>
                                <input type="text" value={user.username} readOnly className="w-full bg-gray-800 border border-gray-600 rounded px-4 py-2 text-gray-300 focus:outline-none focus:border-[#D4AF37]" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">手机号</label>
                                <input type="text" value={user.phone || '未绑定'} readOnly className="w-full bg-gray-800 border border-gray-600 rounded px-4 py-2 text-gray-300 focus:outline-none focus:border-[#D4AF37]" />
                            </div>
                            <button className="px-6 py-2 bg-[#D4AF37] text-[#1E293B] rounded font-bold hover:bg-[#b8962e] transition-colors">
                                保存修改
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}