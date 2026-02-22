import { NextResponse } from 'next/server';
import axios from 'axios';
import { isRealTimeTrading } from '@/lib/market-time';

// ----------------------------------------------------------------------
// 类型定义
// ----------------------------------------------------------------------

export interface MarketIndex {
  name: string;
  code: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number; // 成交量（手）
  amount: number; // 成交额（元）
  open: number;
  prevClose: number;
  high: number;
  low: number;
  miniChartData: number[]; // 迷你分时图数据
}

export interface WatchListStock {
  name: string;
  code: string;
  price: number;
  change: number;
  changePercent: number;
  rating: number; // 1-5 星级
}

export interface HotStock {
  name: string;
  code: string;
  price: number;
  changePercent: number;
  rating: number;
  reason: string; // 推荐理由/热度原因
}

export interface AnalysisRecord {
  id: string;
  name: string;
  code: string;
  date: string;
  rating: number;
  summary: string;
}

export interface MarketData {
  indices: MarketIndex[];
  distribution: {
    up: number;
    down: number;
    flat: number;
    limitUp: number; // 涨停
    limitDown: number; // 跌停
  };
  sectors: {
    name: string;
    code: string;
    changePercent: number;
    topStock: string;
    topStockChange: number;
  }[];
  watchList: WatchListStock[];
  hotStocks: HotStock[];
  newbieStocks: HotStock[];
  analysisHistory: AnalysisRecord[];
  isTrading: boolean;
  capitalFlow: {
    mainInflow: number; // 主力净流入
    northInflow: number; // 北向资金
    totalVolume: number; // 两市成交额
    sentiment: 'strong_bull' | 'balance' | 'strong_bear';
  };
}

// ----------------------------------------------------------------------
// 辅助函数：生成迷你分时图 (模拟)
// ----------------------------------------------------------------------
function generateMiniChartData(prevClose: number, current: number, high: number, low: number) {
  // 简单模拟：起点昨收，终点当前，中间随机，但在高低之间
  const data = [prevClose];
  for (let i = 0; i < 18; i++) {
    const random = Math.random();
    const val = low + (high - low) * random;
    data.push(val);
  }
  data.push(current);
  return data;
}

// ----------------------------------------------------------------------
// 核心数据获取函数
// ----------------------------------------------------------------------

// 1. 获取板块排行 (Real Sector Ranking from East Money)
async function fetchSectorRank() {
  try {
    const url = 'http://push2.eastmoney.com/api/qt/clist/get';
    const params = {
      pn: 1,
      pz: 6, // 取前6个
      po: 1, // 降序
      np: 1,
      ut: 'bd1d9ddb04089700cf9c27f6f7426281',
      fltt: 2,
      invt: 2,
      fid: 'f3', // 按涨跌幅排序
      fs: 'm:90 t:2 f:!50', // 行业板块
      fields: 'f12,f13,f14,f2,f3,f62,f128,f136,f140'
    };
    
    const res = await axios.get(url, { params, timeout: 3000 });
    const list = res.data?.data?.diff || [];
    
    return list.map((item: any) => ({
      name: item.f14,
      code: item.f12,
      changePercent: item.f3,
      topStock: item.f128 || '---',
      topStockChange: item.f136 || 0
    }));
  } catch (error) {
    console.error('Fetch Sector Rank Error:', error);
    return [];
  }
}

// 2. 获取资金流向 (Real Capital Flow from East Money)
async function fetchCapitalFlow() {
  try {
    const url = 'http://push2.eastmoney.com/api/qt/kamt/get';
    const params = {
      fields1: 'f1,f2,f3,f4',
      fields2: 'f51,f52,f53,f54',
      ut: 'b2884a393a59ad64002292a3e90d46a5'
    };
    
    const res = await axios.get(url, { params, timeout: 3000 });
    const data = res.data?.data;
    
    // 北向资金 = 沪股通(hk2sh) + 深股通(hk2sz)
    const northInflow = (parseFloat(data?.hk2sh?.dayNetAmtIn || 0) + parseFloat(data?.hk2sz?.dayNetAmtIn || 0)) / 10000; // 转换为亿元

    return {
      mainInflow: 0, // 暂时没有简单的全市场主力接口，保持0或模拟
      northInflow: parseFloat(northInflow.toFixed(2)),
      totalVolume: 0, // 后续在指数接口累加
      sentiment: northInflow > 0 ? 'strong_bull' : 'balance'
    };
  } catch (error) {
    console.error('Fetch Capital Flow Error:', error);
    return { mainInflow: 0, northInflow: 0, totalVolume: 0, sentiment: 'balance' };
  }
}

// 3. 获取市场涨跌分布 (Real Market Distribution from East Money)
async function fetchMarketDistribution() {
  try {
    // 东方财富涨跌分布接口
    const url = 'http://push2.eastmoney.com/api/qt/mkt/updown/get';
    const params = {
        fields: 'f1,f2,f3,f4,f5,f6', // f1:涨, f2:跌, f3:平, f4:涨停, f5:跌停
        ut: 'bd1d9ddb04089700cf9c27f6f7426281' 
    };

    const res = await axios.get(url, { params, timeout: 3000 });
    const data = res.data?.data;

    if (!data) return { up: 0, down: 0, flat: 0, limitUp: 0, limitDown: 0 };

    return {
        up: data.f1,
        down: data.f2,
        flat: data.f3,
        limitUp: data.f4,
        limitDown: data.f5
    };
  } catch (error) {
      console.error('Fetch Market Distribution Error:', error);
      return { up: 2000, down: 2000, flat: 200, limitUp: 50, limitDown: 10 }; // Fallback
  }
}

// 4. 获取热门股 (Real Hot Stocks from East Money)
async function fetchHotStocks() {
  try {
    const url = 'http://push2.eastmoney.com/api/qt/clist/get';
    const params = {
      pn: 1,
      pz: 3,
      po: 1,
      np: 1,
      ut: 'bd1d9ddb04089700cf9c27f6f7426281',
      fltt: 2,
      invt: 2,
      fid: 'f3',
      fs: 'm:0+t:6,m:0+t:80', // 沪深A股
      fields: 'f12,f14,f2,f3'
    };
    
    const res = await axios.get(url, { params, timeout: 3000 });
    const list = res.data?.data?.diff || [];
    
    return list.map((item: any) => ({
      name: item.f14,
      code: item.f12,
      price: item.f2 || 0,
      changePercent: item.f3,
      rating: 4,
      reason: '市场资金抢筹'
    }));
  } catch (error) {
    console.error('Fetch Hot Stocks Error:', error);
    return [];
  }
}

// 5. 批量获取股票数据 (Sina Interface)
async function fetchStocksData(codes: string[]) {
    if (codes.length === 0) return [];
    
    try {
        const listStr = codes.join(',');
        const response = await axios.get(`http://hq.sinajs.cn/list=${listStr}`, {
            headers: { Referer: 'http://finance.sina.com.cn' },
            responseType: 'arraybuffer',
        });

        const decoder = new TextDecoder('gbk');
        const text = decoder.decode(response.data);
        const lines = text.split('\n').filter(line => line.includes('="'));
        
        const results: any[] = [];

        lines.forEach(line => {
            const matches = line.match(/var hq_str_(\w+)="([^"]+)"/);
            if (matches && matches.length >= 3) {
                const codeWithPrefix = matches[1];
                const code = codeWithPrefix.substring(2); // remove sh/sz
                const data = matches[2].split(',');
                
                const name = data[0];
                const open = parseFloat(data[1]);
                const prevClose = parseFloat(data[2]);
                const current = parseFloat(data[3]);
                const high = parseFloat(data[4]);
                const low = parseFloat(data[5]);
                const volume = parseFloat(data[8]);
                const amount = parseFloat(data[9]);

                const change = current - prevClose;
                const changePercent = prevClose === 0 ? 0 : (change / prevClose) * 100;

                results.push({
                    name, code, price: current, change, changePercent, volume, amount,
                    open, prevClose, high, low, codeWithPrefix
                });
            }
        });
        return results;
    } catch (error) {
        console.error('Fetch Stocks Data Error:', error);
        return [];
    }
}

// ----------------------------------------------------------------------
// 主 API 处理函数
// ----------------------------------------------------------------------

// 固定的自选股和新手股列表 (代码)
const WATCH_LIST_CODES = ['sh600519', 'sz300750', 'sh600036', 'sh600030'];
const NEWBIE_STOCK_CODES = ['sh600900', 'sh601088'];

// 模拟历史记录 (保持不变)
const mockHistory: AnalysisRecord[] = [
  { id: '1', name: '万科A', code: '000002', date: '2024-02-20 14:30', rating: 2, summary: '房地产行业下行周期，债务风险需警惕' },
  { id: '2', name: '中际旭创', code: '300308', date: '2024-02-19 10:15', rating: 5, summary: '光模块龙头，业绩超预期，AI核心受益' },
];

export async function GET() {
  try {
    const isTrading = isRealTimeTrading();

    // 并行获取所有数据
    const [
      indicesData, 
      sectors, 
      capitalFlow, 
      distribution, 
      hotStocksRaw,
      watchListRaw,
      newbieStocksRaw
    ] = await Promise.all([
      fetchStocksData(['sh000001', 'sz399001', 'sz399006']),
      fetchSectorRank(),
      fetchCapitalFlow(),
      fetchMarketDistribution(),
      fetchHotStocks(),
      fetchStocksData(WATCH_LIST_CODES),
      fetchStocksData(NEWBIE_STOCK_CODES)
    ]);

    // 处理指数数据
    const indices = indicesData.map(item => ({
        ...item,
        miniChartData: generateMiniChartData(item.prevClose, item.price, item.high, item.low)
    }));

    // 处理资金流总成交额 (累加指数成交额)
    let totalVolume = 0;
    indices.forEach(idx => totalVolume += idx.amount);
    
    // 修正 CapitalFlow 的 totalVolume
    const finalCapitalFlow = {
        ...capitalFlow,
        totalVolume: totalVolume,
        // 主力净流入：由于缺乏免费的实时全市场主力数据接口，此处暂时置为 0，避免误导
        // 后续可接入 Level-2 数据源
        mainInflow: 0
    };

    // 处理自选股
    const watchList = watchListRaw.map(item => ({
        name: item.name,
        code: item.code,
        price: item.price,
        change: item.change,
        changePercent: item.changePercent,
        rating: 5 // 模拟评级
    }));

    // 处理新手股
    const newbieStocks = newbieStocksRaw.map(item => ({
        name: item.name,
        code: item.code,
        price: item.price,
        changePercent: item.changePercent,
        rating: 5,
        reason: '高分红低波动典范'
    }));

    // 处理热门股 (补充价格，如果东财接口没返回价格)
    // 暂时直接使用 fetchHotStocks 返回的数据，注意它可能缺价格
    // 如果需要价格，可以二次查询，这里简单处理
    const hotStocks = hotStocksRaw.map((item: any) => ({
        ...item,
        price: item.price || 0
    }));

    const data: MarketData = {
      indices,
      distribution,
      sectors,
      watchList,
      hotStocks,
      newbieStocks,
      analysisHistory: mockHistory,
      isTrading,
      capitalFlow: finalCapitalFlow
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in GET /api/market:', error);
    return NextResponse.json({ error: 'Failed to fetch market data' }, { status: 500 });
  }
}
