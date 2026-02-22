'use client';

import React, { useState } from 'react';
import { X, User, Lock, Phone, MessageSquare, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export function AuthModal({ isOpen, onClose, initialMode = 'login' }: AuthModalProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [loginMethod, setLoginMethod] = useState<'password' | 'phone'>('password');
  const [formData, setFormData] = useState({ username: '', password: '', phone: '', code: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        if (mode === 'login') {
            await login(formData.username || 'Investor', formData.password);
        } else {
            await register(formData.username || 'NewUser', formData.password);
        }
        onClose();
    } catch (err) {
        setError('操作失败，请重试');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-[#1E293B] rounded-2xl shadow-2xl border border-gray-700 flex overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Left Side (Decoration) - Hidden on Mobile */}
        <div className="hidden md:flex w-[160px] bg-gradient-to-br from-[#0F172A] to-[#1E293B] flex-col justify-between p-6 border-r border-gray-700 relative overflow-hidden">
            <div className="relative z-10">
                <div className="w-10 h-10 bg-[#D4AF37] rounded-lg flex items-center justify-center shadow-lg mb-4">
                    <ShieldCheck className="text-[#1E293B] w-6 h-6" />
                </div>
                <h3 className="text-[#D4AF37] font-bold text-lg leading-tight">金算盘<br/>专业投研</h3>
            </div>
            <div className="relative z-10 text-xs text-gray-500 leading-relaxed">
                32角色AI矩阵<br/>全维度深度扫描<br/>助你穿越牛熊
            </div>
            {/* Background Pattern */}
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#D4AF37]/10 rounded-full blur-2xl"></div>
        </div>

        {/* Right Side (Form) */}
        <div className="flex-1 p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex gap-4 text-sm font-bold">
                    <button 
                        onClick={() => setMode('login')}
                        className={cn(
                            "pb-1 transition-colors relative",
                            mode === 'login' ? "text-[#D4AF37]" : "text-gray-500 hover:text-gray-300"
                        )}
                    >
                        登录
                        {mode === 'login' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D4AF37] rounded-full" />}
                    </button>
                    <button 
                        onClick={() => setMode('register')}
                        className={cn(
                            "pb-1 transition-colors relative",
                            mode === 'register' ? "text-[#D4AF37]" : "text-gray-500 hover:text-gray-300"
                        )}
                    >
                        注册
                        {mode === 'register' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D4AF37] rounded-full" />}
                    </button>
                </div>
                <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'login' && (
                    <div className="flex gap-2 mb-2 text-xs">
                        <button 
                            type="button"
                            onClick={() => setLoginMethod('password')}
                            className={cn(
                                "px-3 py-1.5 rounded-full transition-colors border",
                                loginMethod === 'password' ? "bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/30" : "bg-transparent text-gray-500 border-transparent hover:bg-gray-800"
                            )}
                        >
                            密码登录
                        </button>
                        <button 
                            type="button"
                            onClick={() => setLoginMethod('phone')}
                            className={cn(
                                "px-3 py-1.5 rounded-full transition-colors border",
                                loginMethod === 'phone' ? "bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/30" : "bg-transparent text-gray-500 border-transparent hover:bg-gray-800"
                            )}
                        >
                            验证码登录
                        </button>
                    </div>
                )}

                {loginMethod === 'password' ? (
                    <>
                        <div className="relative group">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-[#D4AF37] transition-colors" />
                            <input 
                                type="text" 
                                placeholder="用户名 / 手机号 / 邮箱" 
                                value={formData.username}
                                onChange={e => setFormData({...formData, username: e.target.value})}
                                className="w-full bg-gray-800/50 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-sm text-gray-200 outline-none focus:border-[#D4AF37] transition-colors"
                            />
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-[#D4AF37] transition-colors" />
                            <input 
                                type="password" 
                                placeholder="密码" 
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})}
                                className="w-full bg-gray-800/50 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-sm text-gray-200 outline-none focus:border-[#D4AF37] transition-colors"
                            />
                        </div>
                    </>
                ) : (
                    <>
                        <div className="relative group">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-[#D4AF37] transition-colors" />
                            <input 
                                type="text" 
                                placeholder="手机号" 
                                value={formData.phone}
                                onChange={e => setFormData({...formData, phone: e.target.value})}
                                className="w-full bg-gray-800/50 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-sm text-gray-200 outline-none focus:border-[#D4AF37] transition-colors"
                            />
                        </div>
                        <div className="flex gap-3">
                            <div className="relative group flex-1">
                                <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-[#D4AF37] transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="验证码" 
                                    value={formData.code}
                                    onChange={e => setFormData({...formData, code: e.target.value})}
                                    className="w-full bg-gray-800/50 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-sm text-gray-200 outline-none focus:border-[#D4AF37] transition-colors"
                                />
                            </div>
                            <button type="button" className="px-4 bg-gray-800 hover:bg-gray-700 text-xs text-[#D4AF37] rounded-lg border border-gray-600 transition-colors whitespace-nowrap">
                                获取验证码
                            </button>
                        </div>
                    </>
                )}

                {error && <div className="text-red-500 text-xs text-center">{error}</div>}

                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] font-bold py-3 rounded-lg shadow-lg shadow-[#D4AF37]/20 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (mode === 'login' ? '立即登录' : '注册账号')}
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                </button>
            </form>

            <div className="mt-6 text-center text-xs text-gray-500">
                登录即代表您同意 <span className="text-[#D4AF37] cursor-pointer hover:underline">用户协议</span> 和 <span className="text-[#D4AF37] cursor-pointer hover:underline">隐私政策</span>
            </div>
        </div>
      </div>
    </div>
  );
}