import { NextResponse } from 'next/server';
import axios from 'axios';
import NodeCache from 'node-cache';
import { isRealTimeTrading } from '@/lib/market-time';

// 初始化缓存：标准 TTL 5分钟，检查周期 10分钟
const klineCache = new NodeCache({ stdTTL: 300, checkperiod: 600 });

// ----------------------------------------------------------------------
// 辅助函数
// ----------------------------------------------------------------------

// 格式化股票代码为东财接口格式 (600519 -> 1.600519, 000001 -> 0.000001, BK0473 -> 90.BK0473)
function formatCodeForEastMoney(code: string): string {
  // Sector/Block
  if (code.startsWith('BK')) {
      return `90.${code}`;
  }

  // 移除可能存在的 sh/sz 前缀
  const cleanCode = code.replace(/^(sh|sz)/i, '');
  
  if (cleanCode.startsWith('6')) return `1.${cleanCode}`; // 上证
  if (cleanCode.startsWith('0') || cleanCode.startsWith('3')) return `0.${cleanCode}`; // 深证
  if (cleanCode.startsWith('8') || cleanCode.startsWith('4')) return `0.${cleanCode}`; // 北交所 (暂归为0，需验证)
  
  return `1.${cleanCode}`; // 默认上证
}

// ----------------------------------------------------------------------
// 主逻辑
// ----------------------------------------------------------------------

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const type = searchParams.get('type') || '101'; // 101=日K, 102=周K, 103=月K, 1=1分
  const limit = searchParams.get('limit') || '120'; // 默认120根

  // 1. 参数校验
  if (!code) {
    console.warn('[API/Kline] Missing stock code');
    return NextResponse.json({ error: 'Stock code is required' }, { status: 400 });
  }

  const secid = formatCodeForEastMoney(code);
  const cacheKey = `kline_${secid}_${type}_${limit}`;

  console.log(`[API/Kline] Requesting data for ${code} (secid: ${secid}, type: ${type}, limit: ${limit})`);

  // 2. 尝试从缓存获取
  const cachedData = klineCache.get(cacheKey);
  if (cachedData) {
    console.log(`[API/Kline] Cache HIT for ${cacheKey}`);
    return NextResponse.json(cachedData);
  }

  try {
    const isTrading = isRealTimeTrading();
    
    // 3. 调用东方财富接口
    const url = 'http://push2his.eastmoney.com/api/qt/stock/kline/get';
    const params = {
      secid: secid,
      fields1: 'f1,f2,f3,f4,f5,f6',
      fields2: 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61', // 日期,开,收,高,低,量,额,振幅,换手,涨跌,涨跌幅
      klt: type, // 周期
      fqt: 1, // 前复权
      end: '20500101', // 截止日期（未来日期表示最新）
      lmt: limit
    };

    console.time(`[API/Kline] Fetch EastMoney ${secid}`);
    const res = await axios.get(url, { params, timeout: 5000 });
    console.timeEnd(`[API/Kline] Fetch EastMoney ${secid}`);

    const data = res.data?.data;

    // 4. 空态与异常处理
    if (!data || !data.klines || !Array.isArray(data.klines)) {
      console.warn(`[API/Kline] No data found for ${secid}`);
      return NextResponse.json({ error: 'No data found', code: 'DATA_EMPTY' }, { status: 404 });
    }

    // 5. 数据清洗与转换
    const klines = data.klines.map((item: string) => {
      const parts = item.split(',');
      if (parts.length < 7) return null; // 数据残缺过滤

      return {
        time: parts[0], // 日期字符串 "YYYY-MM-DD"
        open: parseFloat(parts[1]),
        close: parseFloat(parts[2]),
        high: parseFloat(parts[3]),
        low: parseFloat(parts[4]),
        volume: parseFloat(parts[5]),
        amount: parseFloat(parts[6]),
        // 其他字段按需解析
      };
    }).filter(Boolean); // 过滤 null

    // 6. 数据排序 (虽然东财通常是升序，但为了保险起见，按时间戳升序排列)
    klines.sort((a: any, b: any) => new Date(a.time).getTime() - new Date(b.time).getTime());

    console.log(`[API/Kline] Successfully processed ${klines.length} records for ${secid}`);

    // 7. 存入缓存
    // 如果是交易时段，缓存 5 分钟
    // 如果是非交易时段，缓存 24 小时 (86400秒)
    const ttl = isTrading ? 300 : 86400;
    klineCache.set(cacheKey, klines, ttl);

    return NextResponse.json(klines);

  } catch (error: any) {
    // 8. 错误上报 (模拟 Sentry)
    console.error(`[API/Kline] Error fetching data for ${secid}:`, error.message);
    if (error.response) {
        console.error('[API/Kline] Upstream Response Status:', error.response.status);
    }
    
    return NextResponse.json({ 
        error: 'Failed to fetch kline data', 
        details: error.message 
    }, { status: 500 });
  }
}
