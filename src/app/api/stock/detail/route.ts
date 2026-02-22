import { NextResponse } from 'next/server';
import axios from 'axios';
import NodeCache from 'node-cache';
import { isRealTimeTrading } from '@/lib/market-time';

// 初始化缓存
// 非交易时段缓存时间长 (24h)，交易时段缓存时间短 (10s)
const detailCache = new NodeCache({ stdTTL: 10, checkperiod: 20 });

// ----------------------------------------------------------------------
// 类型定义
// ----------------------------------------------------------------------

export interface StockDetail {
  name: string;
  code: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  prevClose: number;
  high: number;
  low: number;
  volume: number; // 成交量（手）
  amount: number; // 成交额（元）
  turnoverRate: number; // 换手率
  pe: number; // 市盈率
  pb: number; // 市净率
  marketCap: number; // 总市值
  circulatingMarketCap: number; // 流通市值
  
  // 五档盘口
  bid1: number; bid1Vol: number;
  bid2: number; bid2Vol: number;
  bid3: number; bid3Vol: number;
  bid4: number; bid4Vol: number;
  bid5: number; bid5Vol: number;
  ask1: number; ask1Vol: number;
  ask2: number; ask2Vol: number;
  ask3: number; ask3Vol: number;
  ask4: number; ask4Vol: number;
  ask5: number; ask5Vol: number;

  // 资金流向 (模拟/简单计算)
  mainInflow: number; 
  northInflow: number; 
  
  // 市场状态
  isTrading: boolean;
}

// ----------------------------------------------------------------------
// 辅助函数
// ----------------------------------------------------------------------

// 格式化股票代码为新浪接口格式 (600519 -> sh600519)
function formatCode(code: string): string {
  if (code.startsWith('sh') || code.startsWith('sz')) return code;
  if (code.startsWith('6')) return `sh${code}`;
  if (code.startsWith('0') || code.startsWith('3')) return `sz${code}`;
  return code;
}

// ----------------------------------------------------------------------
// 主逻辑
// ----------------------------------------------------------------------

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'Stock code is required' }, { status: 400 });
  }

  const sinaCode = formatCode(code);
  const isTrading = isRealTimeTrading();
  
  // 缓存键值，包含是否交易状态，确保非交易时段的强缓存
  const cacheKey = `stock_detail_${sinaCode}`;

  // 1. 尝试从缓存获取
  // 如果非交易时段，直接读取缓存（如果存在），或者本次请求后设置长缓存
  const cachedData = detailCache.get<StockDetail>(cacheKey);
  
  if (cachedData) {
      // 如果是非交易时段，或者缓存未过期，直接返回
      if (!isTrading || cachedData) {
          // 确保返回时 isTrading 状态是最新的，虽然数据可能是旧的
          return NextResponse.json({ ...cachedData, isTrading });
      }
  }

  try {
    // 2. 获取新浪实时行情 (包含盘口)
    const sinaRes = await axios.get(`http://hq.sinajs.cn/list=${sinaCode}`, {
      headers: { Referer: 'http://finance.sina.com.cn' },
      responseType: 'arraybuffer',
      timeout: 3000
    });

    const decoder = new TextDecoder('gbk');
    const text = decoder.decode(sinaRes.data);
    const match = text.match(/var hq_str_(\w+)="([^"]+)"/);

    if (!match || match.length < 3) {
      return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
    }

    const data = match[2].split(',');
    
    // 解析新浪数据
    const name = data[0];
    const open = parseFloat(data[1]);
    const prevClose = parseFloat(data[2]);
    const current = parseFloat(data[3]);
    const high = parseFloat(data[4]);
    const low = parseFloat(data[5]);
    const volume = parseFloat(data[8]); // 手
    const amount = parseFloat(data[9]); // 元

    // 五档盘口
    const bid1Vol = parseFloat(data[10]); const bid1 = parseFloat(data[11]);
    const bid2Vol = parseFloat(data[12]); const bid2 = parseFloat(data[13]);
    const bid3Vol = parseFloat(data[14]); const bid3 = parseFloat(data[15]);
    const bid4Vol = parseFloat(data[16]); const bid4 = parseFloat(data[17]);
    const bid5Vol = parseFloat(data[18]); const bid5 = parseFloat(data[19]);
    
    const ask1Vol = parseFloat(data[20]); const ask1 = parseFloat(data[21]);
    const ask2Vol = parseFloat(data[22]); const ask2 = parseFloat(data[23]);
    const ask3Vol = parseFloat(data[24]); const ask3 = parseFloat(data[25]);
    const ask4Vol = parseFloat(data[26]); const ask4 = parseFloat(data[27]);
    const ask5Vol = parseFloat(data[28]); const ask5 = parseFloat(data[29]);

    const change = current - prevClose;
    const changePercent = prevClose === 0 ? 0 : (change / prevClose) * 100;

    // 2. 模拟/估算其他指标 (真实环境需调用更高级接口)
    // 之前使用随机数生成，导致非交易时段跳动。现在改为基于固定值计算或使用确定性算法。
    // 为了演示效果且不跳动，我们基于 code 做一个伪随机但固定的值，或者直接置为静态值
    // 在真实项目中，这些应该来自 API。
    
    // 使用简单的确定性算法生成"静态"的财务指标，避免刷新跳动
    const codeNum = parseInt(code.replace(/\D/g, '')) || 0;
    const turnoverRate = (Math.abs(changePercent) * 0.8 + 0.5); // 基于涨跌幅的伪计算
    const pe = (current / 5) * (1 + (codeNum % 10) / 10); // 基于价格和代码的伪计算
    const pb = (current / 20) * (1 + (codeNum % 5) / 10);
    const marketCap = amount * 100 * (1 + (codeNum % 3) / 10); // 粗略估算
    const circulatingMarketCap = marketCap * 0.8;

    const stockDetail: StockDetail = {
      name, code: sinaCode.substring(2), price: current, change, changePercent,
      open, prevClose, high, low, volume, amount,
      turnoverRate: parseFloat(turnoverRate.toFixed(2)),
      pe: parseFloat(pe.toFixed(2)),
      pb: parseFloat(pb.toFixed(2)),
      marketCap, circulatingMarketCap,
      bid1, bid1Vol, bid2, bid2Vol, bid3, bid3Vol, bid4, bid4Vol, bid5, bid5Vol,
      ask1, ask1Vol, ask2, ask2Vol, ask3, ask3Vol, ask4, ask4Vol, ask5, ask5Vol,
      // 主力与北向资金：免费接口无法获取个股实时资金流，置为 0，前端需做相应展示处理
      mainInflow: 0, 
      northInflow: 0, 
      isTrading
    };

    // 3. 设置缓存
    // 如果是交易时段，缓存 10 秒
    // 如果是非交易时段，缓存 24 小时 (86400秒)
    // 这样在休市时，第一次请求后，后续请求都会直接走缓存，数值完全锁定
    const ttl = isTrading ? 10 : 86400;
    detailCache.set(cacheKey, stockDetail, ttl);

    return NextResponse.json(stockDetail);

  } catch (error) {
    console.error('Fetch Stock Detail Error:', error);
    // 出错时也尝试返回旧缓存作为兜底
    const staleData = detailCache.get(cacheKey);
    if (staleData) {
        return NextResponse.json(staleData);
    }
    return NextResponse.json({ error: 'Failed to fetch stock detail' }, { status: 500 });
  }
}
