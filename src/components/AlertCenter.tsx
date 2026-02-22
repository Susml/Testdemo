'use client';

import React, { useState } from 'react';
import { Bell, AlertTriangle, Plus, CheckCircle, X, Layers, Activity, TrendingUp, DollarSign } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

type AlertType = 'stock' | 'sector';

interface Alert {
  id: number;
  type: AlertType;
  name: string;
  code: string;
  condition: string;
  status: 'pending' | 'triggered' | 'read';
  time: string;
  value?: string; // Trigger value
}

export function AlertCenter() {
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: 1, type: 'stock', name: '贵州茅台', code: '600519', condition: '跌破 1600.00', status: 'pending', time: '2024-02-21 14:00' },
    { id: 2, type: 'stock', name: '宁德时代', code: '300750', condition: '涨幅超过 5%', status: 'triggered', time: '2024-02-21 10:30', value: '+5.2%' },
    { id: 3, type: 'sector', name: '半导体', code: 'BK0473', condition: '主力净流入 > 5亿', status: 'pending', time: '2024-02-21 09:45' },
    { id: 4, type: 'sector', name: '白酒', code: 'BK0477', condition: '跌幅超过 3%', status: 'triggered', time: '2024-02-21 11:15', value: '-3.2%' },
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState<AlertType>('stock');

  const markAsRead = (id: number) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'read' } : a));
  };

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock add
    const newAlert: Alert = {
        id: Date.now(),
        type: addType,
        name: addType === 'stock' ? '自定义标的' : '自定义板块',
        code: '000000',
        condition: '自定义条件',
        status: 'pending',
        time: new Date().toLocaleString()
    };
    setAlerts([newAlert, ...alerts]);
    setShowAddModal(false);
  };

  return (
    <div className="bg-[#1E293B] rounded-xl shadow-sm border border-gray-700 p-5 h-full relative overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#D4AF37]" />
          预警中心
        </h3>
        <button 
          onClick={() => setShowAddModal(true)}
          className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-[#D4AF37] transition-colors" 
          title="添加预警"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-1">
        {alerts.filter(a => a.status !== 'read').map((alert) => (
          <div key={alert.id} className={cn(
            "p-3 rounded-lg border flex items-start justify-between transition-all group relative overflow-hidden",
            alert.status === 'triggered' ? "bg-red-500/10 border-red-500/30" : "bg-gray-800/50 border-gray-700/50"
          )}>
            {/* Type Indicator Bar */}
            <div className={cn(
                "absolute left-0 top-0 bottom-0 w-1",
                alert.type === 'stock' ? "bg-blue-500" : "bg-[#D4AF37]"
            )} />

            <div className="pl-2">
              <div className="flex items-center gap-2 mb-1">
                {alert.type === 'sector' && <Layers className="w-3 h-3 text-[#D4AF37]" />}
                <span className="text-sm font-bold text-gray-200">{alert.name}</span>
                <span className="text-xs text-gray-500 font-mono">{alert.code}</span>
              </div>
              <div className="text-xs text-gray-400 flex items-center gap-1">
                <AlertTriangle className={cn("w-3 h-3", alert.status === 'triggered' ? "text-red-500" : "text-gray-500")} />
                {alert.condition}
              </div>
            </div>
            <div className="text-right flex flex-col items-end gap-1">
              <div className={cn(
                "text-[10px] px-1.5 py-0.5 rounded border inline-block",
                alert.status === 'triggered' ? "bg-red-500/20 text-red-400 border-red-500/30" : "bg-gray-700 text-gray-400 border-gray-600"
              )}>
                {alert.status === 'triggered' ? (alert.value || '已触发') : '监控中'}
              </div>
              <div className="text-[10px] text-gray-500 font-mono">{alert.time.split(' ')[1]}</div>
              
              {alert.status === 'triggered' && (
                <button 
                  onClick={() => markAsRead(alert.id)}
                  className="text-[10px] text-gray-400 hover:text-green-400 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity mt-1"
                >
                  <CheckCircle className="w-3 h-3" /> 标记已读
                </button>
              )}
            </div>
          </div>
        ))}
        {alerts.filter(a => a.status !== 'read').length === 0 && (
          <div className="text-center py-8 text-gray-500 text-sm flex flex-col items-center gap-2">
             <div className="p-3 bg-gray-800 rounded-full">
                <Bell className="w-6 h-6 text-gray-600" />
             </div>
             暂无未读预警
          </div>
        )}
      </div>

      {/* Add Alert Modal */}
      {showAddModal && (
        <div className="absolute inset-0 bg-[#1E293B] z-20 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200">
           <div className="flex justify-between items-center p-4 border-b border-gray-700 bg-[#0F172A]">
            <h3 className="text-lg font-bold text-gray-100">添加监控预警</h3>
            <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex border-b border-gray-700 bg-[#1E293B]">
              <button 
                onClick={() => setAddType('stock')}
                className={cn(
                    "flex-1 py-3 text-sm font-bold transition-colors relative",
                    addType === 'stock' ? "text-blue-400" : "text-gray-400 hover:text-gray-200"
                )}
              >
                个股预警
                {addType === 'stock' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />}
              </button>
              <button 
                onClick={() => setAddType('sector')}
                className={cn(
                    "flex-1 py-3 text-sm font-bold transition-colors relative",
                    addType === 'sector' ? "text-[#D4AF37]" : "text-gray-400 hover:text-gray-200"
                )}
              >
                板块预警
                {addType === 'sector' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D4AF37]" />}
              </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
             <div className="space-y-2">
               <label className="text-xs text-gray-400">{addType === 'stock' ? '标的代码' : '板块代码'}</label>
               <input type="text" className="w-full bg-gray-800 border border-gray-600 rounded p-2 text-sm text-gray-200 focus:border-[#D4AF37] outline-none" placeholder={addType === 'stock' ? "如 600519" : "如 BK0473"} />
             </div>
             
             <div className="space-y-2">
               <label className="text-xs text-gray-400">监控指标</label>
               <div className="grid grid-cols-2 gap-2">
                  <button className="bg-gray-700 hover:bg-gray-600 text-xs py-2 rounded border border-gray-600 text-gray-200 flex items-center justify-center gap-1">
                     <Activity className="w-3 h-3" /> 价格/指数涨跌
                  </button>
                  <button className="bg-gray-700 hover:bg-gray-600 text-xs py-2 rounded border border-gray-600 text-gray-200 flex items-center justify-center gap-1">
                     <TrendingUp className="w-3 h-3" /> 涨跌幅偏离
                  </button>
                  {addType === 'sector' && (
                      <button className="bg-gray-700 hover:bg-gray-600 text-xs py-2 rounded border border-gray-600 text-gray-200 flex items-center justify-center gap-1">
                        <DollarSign className="w-3 h-3" /> 主力净流入
                      </button>
                  )}
               </div>
             </div>

             <div className="space-y-2">
               <label className="text-xs text-gray-400">触发条件</label>
               <div className="flex gap-2">
                   <select className="bg-gray-800 border border-gray-600 rounded p-2 text-sm text-gray-200 flex-1 outline-none">
                     <option>大于 (&gt;)</option>
                     <option>小于 (&lt;)</option>
                     <option>涨幅超过</option>
                     <option>跌幅超过</option>
                   </select>
                   <input type="text" className="bg-gray-800 border border-gray-600 rounded p-2 text-sm text-gray-200 w-24 outline-none" placeholder="数值" />
               </div>
             </div>
             
             <button onClick={handleAddAlert} className="w-full bg-[#D4AF37] text-[#1E293B] font-bold py-3 rounded-lg mt-4 hover:bg-[#b8962e] transition-colors shadow-lg shadow-[#D4AF37]/20">
                确认开启监控
             </button>
          </div>
        </div>
      )}
    </div>
  );
}