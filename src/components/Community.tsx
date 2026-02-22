'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, Send, User, Reply, MoreHorizontal, Flag, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '@/context/AuthContext';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

interface Comment {
  id: number;
  user: string;
  avatar?: string;
  content: string;
  time: string;
  likes: number;
  isLiked: boolean;
  replies?: Comment[];
}

export function Community() {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate fetching comments
  useEffect(() => {
    setTimeout(() => {
        setComments([
            { id: 1, user: '牛散大V', content: '这个位置支撑很强，主力已经在吸筹了，看好后续突破！', time: '10分钟前', likes: 128, isLiked: true, replies: [] },
            { id: 2, user: '短线猎手', content: '今天量能有点不够，冲高回落的概率比较大，建议减仓。', time: '30分钟前', likes: 45, isLiked: false, replies: [] },
            { id: 3, user: '价值投资老王', content: '基本面没问题，业绩增长确定性高，这种回调就是倒车接人。', time: '1小时前', likes: 89, isLiked: false, replies: [] },
        ]);
        setIsLoading(false);
    }, 1000);
  }, []);

  const handleLike = (id: number) => {
    setComments(prev => prev.map(c => {
        if (c.id === id) {
            return { ...c, likes: c.isLiked ? c.likes - 1 : c.likes + 1, isLiked: !c.isLiked };
        }
        return c;
    }));
  };

  const handleSubmit = () => {
    if (!inputValue.trim()) return;
    
    if (!user) {
        alert('请先登录后发表评论');
        return;
    }

    const newComment: Comment = {
        id: Date.now(),
        user: user.username,
        avatar: user.avatar,
        content: inputValue,
        time: '刚刚',
        likes: 0,
        isLiked: false,
        replies: []
    };

    if (replyTo) {
        // Handle reply logic (simplified)
        setComments(prev => prev.map(c => {
            if (c.id === replyTo) {
                return { ...c, replies: [...(c.replies || []), newComment] };
            }
            return c;
        }));
        setReplyTo(null);
    } else {
        setComments([newComment, ...comments]);
    }
    
    setInputValue('');
  };

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#D4AF37]" />
          股友交流
        </h3>
        <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{comments.length} 条讨论</span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
        {isLoading ? (
            <div className="flex justify-center items-center h-32 text-[#D4AF37]">
                <Loader2 className="w-6 h-6 animate-spin" />
            </div>
        ) : comments.length === 0 ? (
            <div className="text-center text-gray-500 py-8">暂无评论，快来抢沙发~</div>
        ) : (
            comments.map(comment => (
                <div key={comment.id} className="flex gap-3 group">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center shrink-0 ring-2 ring-gray-800 overflow-hidden">
                        {comment.avatar ? <img src={comment.avatar} className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-gray-300" />}
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-300 hover:text-[#D4AF37] cursor-pointer transition-colors">{comment.user}</span>
                                <span className="text-[10px] text-gray-500">{comment.time}</span>
                            </div>
                            <button className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-gray-300 p-1">
                                <MoreHorizontal className="w-4 h-4" />
                            </button>
                        </div>
                        
                        <p className="text-sm text-gray-300 mt-2 leading-relaxed bg-gray-800/30 p-2 rounded-lg border border-gray-700/30">
                            {comment.content}
                        </p>
                        
                        <div className="flex items-center gap-4 mt-2">
                            <button 
                                onClick={() => handleLike(comment.id)}
                                className={cn(
                                    "flex items-center gap-1.5 text-xs transition-all hover:bg-gray-800 px-2 py-1 rounded",
                                    comment.isLiked ? "text-[#D4AF37]" : "text-gray-500 hover:text-gray-300"
                                )}
                            >
                                <ThumbsUp className={cn("w-3.5 h-3.5", comment.isLiked && "fill-current")} /> 
                                {comment.likes || '赞'}
                            </button>
                            <button 
                                onClick={() => {
                                    setReplyTo(comment.id);
                                    setInputValue(`@${comment.user} `);
                                }}
                                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800 px-2 py-1 rounded transition-all"
                            >
                                <Reply className="w-3.5 h-3.5" /> 回复
                            </button>
                            <button className="ml-auto text-xs text-gray-600 hover:text-red-400 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Flag className="w-3 h-3" /> 举报
                            </button>
                        </div>

                        {/* Nested Replies (Simplified) */}
                        {comment.replies && comment.replies.length > 0 && (
                            <div className="mt-3 pl-3 border-l-2 border-gray-700 space-y-3">
                                {comment.replies.map(reply => (
                                    <div key={reply.id} className="bg-gray-800/20 p-2 rounded">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-bold text-gray-400">{reply.user}</span>
                                            <span className="text-[10px] text-gray-600">{reply.time}</span>
                                        </div>
                                        <p className="text-xs text-gray-400">{reply.content}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ))
        )}
      </div>

      <div className="p-4 border-t border-gray-700 bg-gray-800/20">
        <div className="relative">
            <input 
                type="text" 
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder={user ? (replyTo ? "回复评论..." : "发表你的独到见解...") : "请先登录后参与讨论"}
                disabled={!user}
                className={cn(
                    "w-full bg-gray-900 border border-gray-600 rounded-xl pl-4 pr-12 py-3 text-sm text-gray-200 outline-none transition-all",
                    user ? "focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]" : "cursor-not-allowed opacity-70"
                )}
            />
            <button 
                onClick={handleSubmit}
                disabled={!user || !inputValue.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#D4AF37] text-[#1E293B] rounded-lg hover:bg-[#b8962e] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-[#D4AF37]/20"
            >
                <Send className="w-4 h-4" />
            </button>
        </div>
      </div>
    </div>
  );
}