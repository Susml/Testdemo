import React, { useState } from 'react';
import { BookOpen, ShieldCheck, Scale, AlertCircle, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export function Footer() {
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');

  const openModal = (title: string, e: React.MouseEvent) => {
    e.preventDefault();
    setModalTitle(title);
    setShowModal(true);
  };

  return (
    <>
      <footer className="mt-12 border-t border-gray-700 bg-[#1E293B] py-8 px-4 md:px-6">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="flex-1 space-y-4 w-full">
            <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-lg">
              <BookOpen className="w-5 h-5" />
              新手投研课堂
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-400">
              <a href="#" onClick={(e) => openModal('3分钟看懂星级评级', e)} className="hover:text-[#D4AF37] transition-colors flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full group-hover:bg-[#D4AF37] transition-colors"></span> 3分钟看懂星级评级
              </a>
              <a href="#" onClick={(e) => openModal('怎么看基本面分析？', e)} className="hover:text-[#D4AF37] transition-colors flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full group-hover:bg-[#D4AF37] transition-colors"></span> 怎么看基本面分析？
              </a>
              <a href="#" onClick={(e) => openModal('风险等级 R1-R5 解析', e)} className="hover:text-[#D4AF37] transition-colors flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full group-hover:bg-[#D4AF37] transition-colors"></span> 风险等级 R1-R5 解析
              </a>
              <a href="#" onClick={(e) => openModal('什么是量化择时？', e)} className="hover:text-[#D4AF37] transition-colors flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full group-hover:bg-[#D4AF37] transition-colors"></span> 什么是量化择时？
              </a>
            </div>
          </div>

          <div className="flex-1 space-y-4 border-l-0 md:border-l border-gray-700 pl-0 md:pl-8 w-full border-t md:border-t-0 pt-6 md:pt-0">
             <div className="flex items-center gap-2 text-gray-200 font-bold text-lg">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              合规与风险提示
            </div>
            <div className="text-xs text-gray-500 space-y-2 leading-relaxed">
              <p className="flex items-start gap-2">
                <Scale className="w-4 h-4 text-gray-600 shrink-0 mt-0.5" />
                <span>
                  本系统依据《证券法》《证券投资顾问业务暂行规定》合规运行，所有分析内容仅基于<span className="text-red-400">公开数据与量化模型</span>生成，<span className="text-red-400 font-bold">不构成任何投资建议</span>。
                </span>
              </p>
              <p className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-gray-600 shrink-0 mt-0.5" />
                <span>
                  【风险提示】<span className="text-red-400 font-bold">股市有风险，投资需谨慎</span>。本系统不承诺收益，不进行收益预测。请投资者根据自身风险承受能力（R1-R5）独立决策，自负盈亏。
                </span>
              </p>
              <p className="text-gray-600 pt-2 border-t border-gray-800">
                数据来源：东方财富、新浪财经（<span className="text-orange-400">延迟15分钟</span>） | 备案号：京ICP备XXXXXXXX号-1
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* 模拟新手课堂弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#1E293B] border border-gray-700 rounded-xl shadow-2xl max-w-lg w-full p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-xl font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              {modalTitle}
            </h3>
            
            <div className="space-y-4 text-gray-300 leading-relaxed">
              <p>这里是关于“{modalTitle}”的详细科普内容。</p>
              <p>我们用通俗易懂的语言，为您拆解复杂的金融概念，帮助您快速建立专业的投研思维。</p>
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 mt-4">
                <h4 className="text-sm font-bold text-gray-200 mb-2">核心知识点：</h4>
                <ul className="list-disc list-inside text-sm space-y-1 text-gray-400">
                  <li>知识点一：量化模型的客观性</li>
                  <li>知识点二：数据驱动的决策逻辑</li>
                  <li>知识点三：风险控制的重要性</li>
                </ul>
              </div>
            </div>
            
            <button 
              onClick={() => setShowModal(false)}
              className="w-full mt-6 bg-[#D4AF37] hover:bg-[#b8962e] text-[#1E293B] font-bold py-2 rounded-lg transition-colors"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
}
