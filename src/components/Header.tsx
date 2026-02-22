import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, BarChart2, PieChart, LineChart, Search, Plus, User, Settings, Bell, Clock, ChevronDown, RefreshCw, LogOut, Menu, X } from 'lucide-react';
import { isRealTimeTrading } from '@/lib/market-time';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '@/context/AuthContext';
import { AuthModal } from './AuthModal';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export default function Header() {
  const { user, logout } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const isTrading = isRealTimeTrading();
  const updateTime = new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const pathname = usePathname();
  
  const analysisCount = user ? user.analysisQuota.total - user.analysisQuota.used : 0;

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#1E293B] border-b border-gray-700 flex items-center justify-between px-4 md:px-6 shadow-lg">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button */}
        <button 
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        <Link href="/" className="flex items-center gap-2 md:gap-3">
          <div className="w-8 h-8 bg-[#D4AF37] rounded-lg flex items-center justify-center shadow-lg shadow-[#D4AF37]/20">
            <Calculator className="text-[#1E293B] w-5 h-5" />
          </div>
          <h1 className="text-lg md:text-xl font-bold text-[#D4AF37] tracking-wider">金算盘</h1>
        </Link>


        {/* 股票搜索框 */}
        <div className="hidden md:flex items-center relative group">
          <input 
            type="text" 
            placeholder="输入股票/基金代码/名称，如600519" 
            className="bg-gray-800 border border-gray-600 rounded-l-lg py-1.5 px-4 text-sm text-gray-200 placeholder-gray-500 w-64 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all"
          />
          <button className="bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] h-[34px] px-3 rounded-r-lg flex items-center justify-center transition-colors">
            <Plus className="w-4 h-4" />
          </button>
          <Search className="w-4 h-4 text-gray-500 absolute right-12 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <nav className="hidden lg:flex items-center gap-6">
        <Link href="/" className={cn(
          "transition-colors flex items-center gap-2 text-sm font-medium h-16 px-1 border-b-2",
          pathname === '/' ? "text-white border-[#D4AF37]" : "text-gray-400 hover:text-[#D4AF37] border-transparent hover:border-[#D4AF37]/50"
        )}>
          <BarChart2 className="w-4 h-4" />
          基础行情
        </Link>
        <Link href="/analysis" className={cn(
          "transition-colors flex items-center gap-2 text-sm font-medium h-16 px-1 border-b-2",
          pathname === '/analysis' ? "text-white border-[#D4AF37]" : "text-gray-400 hover:text-[#D4AF37] border-transparent hover:border-[#D4AF37]/50"
        )}>
          <PieChart className="w-4 h-4" />
          深度分析
        </Link>
        <Link href="/advice" className={cn(
          "transition-colors flex items-center gap-2 text-sm font-medium h-16 px-1 border-b-2",
          pathname === '/advice' ? "text-white border-[#D4AF37]" : "text-gray-400 hover:text-[#D4AF37] border-transparent hover:border-[#D4AF37]/50"
        )}>
          <LineChart className="w-4 h-4" />
          投资建议
        </Link>
      </nav>

      <div className="flex items-center gap-6">
        {/* 系统状态提示 */}
        <div className="hidden xl:flex items-center gap-4 text-xs">
          <div className="flex flex-col items-end">
             {user ? (
                 <div className="flex items-center gap-2 text-gray-400">
                   <span>深度分析剩余</span>
                   <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden relative">
                     <div 
                       className={cn(
                         "h-full transition-all duration-300 shadow-[0_0_10px_rgba(212,175,55,0.5)]",
                         analysisCount < 10 ? "bg-red-500" : "bg-[#D4AF37]"
                       )}
                       style={{ width: `${Math.min((analysisCount / 50) * 100, 100)}%` }}
                     ></div>
                   </div>
                   <span className={cn("font-bold", analysisCount < 10 ? "text-red-500" : "text-[#D4AF37]")}>
                     {analysisCount > 999 ? '∞' : `${analysisCount}/50`}
                   </span>
                   {analysisCount < 10 && (
                     <button className="text-[10px] bg-[#D4AF37] text-[#1E293B] px-1.5 rounded font-bold hover:bg-[#b8962e] transition-colors">
                       续费
                     </button>
                   )}
                 </div>
             ) : (
                <div className="text-gray-500">
                    登录查看剩余次数
                </div>
             )}
          </div>
          <div className="h-8 w-px bg-gray-700"></div>
          <div className="flex flex-col text-right">
            <span className="text-gray-400 flex items-center gap-1 justify-end">
              <Clock className="w-3 h-3" /> 数据更新时间
            </span>
            <span className={isTrading ? "text-green-400 font-mono" : "text-gray-500 font-mono"}>
              {isTrading ? updateTime : `${updateTime} 收盘`}
            </span>
          </div>
        </div>

        {/* 用户入口 */}
        <div className="flex items-center gap-3 pl-4 border-l border-gray-700">
          <button className="text-gray-400 hover:text-[#D4AF37] transition-colors relative">
            <Bell className="w-5 h-5" />
            {user && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
          </button>
          
          {user ? (
              <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-800 py-1 px-2 rounded-lg transition-colors group relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#b8962e] flex items-center justify-center text-xs text-[#1E293B] font-bold ring-2 ring-gray-700 group-hover:ring-[#D4AF37] transition-all overflow-hidden">
                  {user.avatar ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" /> : user.username.substring(0, 2).toUpperCase()}
                </div>
                <div className="hidden group-hover:block absolute top-full right-0 mt-2 w-48 bg-[#1E293B] border border-gray-700 rounded-lg shadow-xl py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-700">
                        <div className="font-bold text-gray-200">{user.username}</div>
                        <div className="text-xs text-[#D4AF37]">{user.vipLevel > 0 ? 'VIP 会员' : '普通用户'}</div>
                    </div>
                    <Link href="/profile" className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white flex items-center gap-2">
                        <User className="w-4 h-4" /> 个人中心
                    </Link>
                    <button className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white flex items-center gap-2">
                        <Settings className="w-4 h-4" /> 设置
                    </button>
                    <button 
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-800 hover:text-red-300 flex items-center gap-2 border-t border-gray-700"
                    >
                        <LogOut className="w-4 h-4" /> 退出登录
                    </button>
                </div>
              </div>
          ) : (
              <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleOpenAuth('login')}
                    className="text-sm text-gray-300 hover:text-white font-medium"
                  >
                    登录
                  </button>
                  <button 
                    onClick={() => handleOpenAuth('register')}
                    className="text-sm bg-[#D4AF37] text-[#1E293B] px-3 py-1.5 rounded font-bold hover:bg-[#b8962e] transition-colors"
                  >
                    注册
                  </button>
              </div>
          )}
        </div>
      </div>
    </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-16 bg-[#0F172A] z-40 lg:hidden overflow-y-auto animate-in slide-in-from-top-4 duration-200">
            <nav className="p-4 space-y-4">
                <div className="space-y-2">
                    <Link 
                        href="/" 
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn("flex items-center gap-3 p-3 rounded-lg transition-colors", pathname === '/' ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "text-gray-400 hover:bg-gray-800")}
                    >
                        <BarChart2 className="w-5 h-5" />
                        <span className="font-bold">基础行情</span>
                    </Link>
                    <Link 
                        href="/analysis" 
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn("flex items-center gap-3 p-3 rounded-lg transition-colors", pathname === '/analysis' ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "text-gray-400 hover:bg-gray-800")}
                    >
                        <PieChart className="w-5 h-5" />
                        <span className="font-bold">深度分析</span>
                    </Link>
                    <Link 
                        href="/advice" 
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn("flex items-center gap-3 p-3 rounded-lg transition-colors", pathname === '/advice' ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "text-gray-400 hover:bg-gray-800")}
                    >
                        <LineChart className="w-5 h-5" />
                        <span className="font-bold">投资建议</span>
                    </Link>
                </div>
                
                <div className="border-t border-gray-700 pt-4">
                    {user ? (
                        <>
                            <div className="flex items-center gap-3 px-3 mb-4">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#b8962e] flex items-center justify-center text-sm text-[#1E293B] font-bold">
                                    {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover rounded-full" /> : user.username.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-200">{user.username}</div>
                                    <div className="text-xs text-[#D4AF37]">{user.vipLevel > 0 ? 'VIP 会员' : '普通用户'}</div>
                                </div>
                            </div>
                            <Link 
                                href="/profile" 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center gap-3 p-3 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg"
                            >
                                <User className="w-5 h-5" /> 个人中心
                            </Link>
                            <button 
                                onClick={() => {
                                    logout();
                                    setIsMobileMenuOpen(false);
                                }}
                                className="w-full flex items-center gap-3 p-3 text-red-400 hover:bg-gray-800 rounded-lg"
                            >
                                <LogOut className="w-5 h-5" /> 退出登录
                            </button>
                        </>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                onClick={() => handleOpenAuth('login')}
                                className="py-2.5 rounded-lg border border-gray-600 text-gray-300 font-bold hover:bg-gray-800"
                            >
                                登录
                            </button>
                            <button 
                                onClick={() => handleOpenAuth('register')}
                                className="py-2.5 rounded-lg bg-[#D4AF37] text-[#1E293B] font-bold hover:bg-[#b8962e]"
                            >
                                注册
                            </button>
                        </div>
                    )}
                </div>
            </nav>
        </div>
      )}

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialMode={authMode} 
    />
    </>
  );
}
