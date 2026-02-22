'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface KLineData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface KLineChartProps {
  code: string;
}

export function KLineChart({ code }: KLineChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any | null>(null);
  const candlestickSeriesRef = useRef<any | null>(null);
  const volumeSeriesRef = useRef<any | null>(null);
  
  const [data, setData] = useState<KLineData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('101'); // 默认日K

  // 1. 获取数据
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/stock/kline?code=${code}&type=${period}&limit=200`);
        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || `请求失败: ${res.status}`);
        }
        
        const json = await res.json();
        
        if (Array.isArray(json) && json.length > 0) {
          // 转换数据格式
          const formattedData = json.map((item: any) => {
             let timeVal: any = item.time;
             // 简单的启发式判断：如果包含冒号，或者是分时数据
             if (item.time.includes(':') || ['1', '60'].includes(period)) {
                 const d = new Date(item.time);
                 if (!isNaN(d.getTime())) {
                     // Lightweight Charts 需要秒级时间戳
                     timeVal = Math.floor(d.getTime() / 1000);
                 }
             }
             return {
                time: timeVal,
                open: Number(item.open),
                high: Number(item.high),
                low: Number(item.low),
                close: Number(item.close),
                volume: Number(item.volume)
             };
          }).sort((a: any, b: any) => {
              const tA = typeof a.time === 'string' ? new Date(a.time).getTime() : a.time * 1000;
              const tB = typeof b.time === 'string' ? new Date(b.time).getTime() : b.time * 1000;
              return tA - tB;
          });
          
          console.log('[KLineChart] Formatted Data:', formattedData.slice(-5));
          
          setData(formattedData);
        } else {
            setData([]); // 空数据
        }
      } catch (error: any) {
        console.error('Failed to load kline data', error);
        setError(error.message || '加载失败');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [code, period]);

  // 2. 初始化/更新图表 (动态导入 lightweight-charts)
    useEffect(() => {
        // Force rebuild comment: Fix v5 API issue
        if (!chartContainerRef.current || data.length === 0) return;

        let resizeObserver: ResizeObserver | null = null;

    const initChart = async () => {
        // 动态导入，确保仅在客户端执行
        // lightweight-charts v5 API 变更：需导入 Series 构造函数
        const { createChart, ColorType, CandlestickSeries, HistogramSeries } = await import('lightweight-charts');
        
        console.log('[KLineChart] initChart triggered. chartRef.current:', chartRef.current);

        // 如果图表未初始化，则创建
        if (!chartRef.current) {
             console.log('[KLineChart] Creating new chart instance');
            const chart = createChart(chartContainerRef.current!, {
                layout: {
                    background: { type: ColorType.Solid, color: 'transparent' },
                    textColor: '#9CA3AF',
                },
                grid: {
                    vertLines: { color: '#374151' },
                    horzLines: { color: '#374151' },
                },
                width: chartContainerRef.current!.clientWidth,
                height: 400,
                timeScale: {
                    timeVisible: true,
                    secondsVisible: false,
                    borderColor: '#374151',
                },
                rightPriceScale: {
                    borderColor: '#374151',
                },
            });

            // K线图层 (v5 API: addSeries(CandlestickSeries, options))
            let candlestickSeries: any;
            let volumeSeries: any;

            try {
                candlestickSeries = chart.addSeries(CandlestickSeries, {
                    upColor: '#EF4444',
                    downColor: '#10B981',
                    borderVisible: false,
                    wickUpColor: '#EF4444',
                    wickDownColor: '#10B981',
                });

                // 成交量图层 (v5 API: addSeries(HistogramSeries, options))
                volumeSeries = chart.addSeries(HistogramSeries, {
                    priceFormat: {
                        type: 'volume',
                    },
                    priceScaleId: '', // 独立缩放
                });
                
                // 设置成交量显示在底部
                volumeSeries.priceScale().applyOptions({
                    scaleMargins: {
                        top: 0.8, // 留出顶部空间给K线
                        bottom: 0,
                    },
                });
            } catch (e) {
                console.error('[KLineChart] Error adding series:', e);
                return;
            }

            // 自适应大小
            resizeObserver = new ResizeObserver(entries => {
                if (entries.length === 0 || entries[0].target !== chartContainerRef.current) { return; }
                const newRect = entries[0].contentRect;
                // 注意：这里使用 chart 变量，而不是 chartRef.current，因为闭包原因，且 chartRef.current 此时可能还未赋值完成（如果是异步的话，但在 await 之后应该没问题）
                // 稳妥起见，我们直接使用 chart 实例
                chart.applyOptions({ width: newRect.width, height: newRect.height });
            });
            resizeObserver.observe(chartContainerRef.current!);
            
            // 赋值给 refs
            chartRef.current = chart;
            candlestickSeriesRef.current = candlestickSeries;
            volumeSeriesRef.current = volumeSeries;
            console.log('[KLineChart] Chart instance created and assigned to ref');
        }

        // 更新数据
        // 注意：这里需要再次检查 refs，虽然上面刚赋值，但为了逻辑严谨
        if (candlestickSeriesRef.current && volumeSeriesRef.current && data.length > 0) {
            console.log('[KLineChart] Setting data to series...', data.length);
            try {
                candlestickSeriesRef.current.setData(data.map(item => ({
                    time: item.time,
                    open: item.open,
                    high: item.high,
                    low: item.low,
                    close: item.close,
                })));

                volumeSeriesRef.current.setData(data.map(item => ({
                    time: item.time,
                    value: item.volume,
                    color: item.close >= item.open ? '#EF444480' : '#10B98180',
                })));
                
                chartRef.current.timeScale().fitContent();
                console.log('[KLineChart] fitContent called');
            } catch (err) {
                console.error('[KLineChart] Error setting data:', err);
            }
        } else {
             console.warn('[KLineChart] Data is empty or series not ready', { dataLen: data.length, hasSeries: !!candlestickSeriesRef.current });
        }
    };

    initChart();

    // 清理函数
    return () => {
        if (resizeObserver) {
            resizeObserver.disconnect();
        }
    };
  }, [data]);

  // 组件卸载时销毁图表
  useEffect(() => {
      return () => {
          if (chartRef.current) {
              chartRef.current.remove();
              chartRef.current = null;
          }
      };
  }, []);

  return (
    <div className="relative">
      {/* 周期切换 */}
      <div className="flex gap-2 mb-4">
        {['101', '102', '103', '1', '60'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-3 py-1 text-xs font-bold rounded transition-colors ${period === p ? 'bg-[#D4AF37] text-[#1E293B]' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            {p === '101' ? '日K' : p === '102' ? '周K' : p === '103' ? '月K' : p === '1' ? '分时' : '60分'}
          </button>
        ))}
      </div>

      {/* 图表容器 */}
      <div ref={chartContainerRef} className="w-full h-[400px] relative bg-gray-900/20 rounded">
        {/* 加载态 */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1E293B]/80 z-10 transition-opacity">
            <Loader2 className="w-8 h-8 animate-spin text-[#D4AF37]" />
          </div>
        )}

        {/* 错误态 */}
        {error && !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1E293B]/90 z-10 text-red-400">
            <AlertCircle className="w-8 h-8 mb-2" />
            <span className="text-sm font-medium">{error}</span>
            <button 
                onClick={() => setPeriod(period)} // 简单的重试逻辑
                className="mt-4 px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-xs transition-colors"
            >
                重试
            </button>
          </div>
        )}

        {/* 空态 */}
        {!isLoading && !error && data.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
                暂无行情数据
            </div>
        )}
      </div>
    </div>
  );
}
