import React from 'react';
import { History, Star, ArrowRight, RotateCcw } from 'lucide-react';
import { AnalysisRecord } from '@/app/api/market/route';

interface AnalysisHistoryProps {
  records: AnalysisRecord[];
}

export function AnalysisHistory({ records }: AnalysisHistoryProps) {
  // Use mock data if records is empty (for demo purpose)
  const displayRecords = records.length > 0 ? records : [
      { id: '1', code: '600519', name: '贵州茅台', date: '10分钟前', rating: 5, summary: '基本面稳健，护城河极深，估值处于合理区间，建议长期关注。' },
      { id: '2', code: '300750', name: '宁德时代', date: '2小时前', rating: 4, summary: '行业竞争加剧，但龙头地位稳固，短期技术面有回调压力。' },
      { id: '3', code: '002594', name: '比亚迪', date: '昨天', rating: 5, summary: '销量持续创新高，海外市场拓展顺利，全产业链优势明显。' },
  ];

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
          <History className="w-5 h-5 text-[#D4AF37]" />
          我的分析记录
        </h3>
        <button className="text-xs text-[#D4AF37] hover:underline">查看全部</button>
      </div>

      <div className="space-y-3">
        {displayRecords.map((record) => (
            <div key={record.id} className="bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 rounded-lg p-3 transition-colors group cursor-pointer relative">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-200">{record.name}</span>
                  <span className="text-xs text-gray-500 font-mono">{record.code}</span>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3 h-3 ${i < record.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-gray-600'}`} 
                    />
                  ))}
                </div>
              </div>
              
              <div className="text-xs text-gray-400 line-clamp-2 mb-2">
                {record.summary}
              </div>

              <div className="flex justify-between items-center text-[10px] text-gray-500 pt-2 border-t border-gray-700/30">
                <span>{record.date}</span>
                <span className="flex items-center gap-1 text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity">
                  重新查看 <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              {/* 重新分析按钮 (悬浮) */}
              <button 
                className="absolute top-2 right-2 p-1.5 bg-gray-700 hover:bg-[#D4AF37] text-gray-400 hover:text-[#1E293B] rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md z-10"
                title="重新分析"
                onClick={(e) => {
                  e.stopPropagation();
                  // 触发重新分析逻辑
                }}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
