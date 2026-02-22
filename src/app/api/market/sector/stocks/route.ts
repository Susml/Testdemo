import { NextResponse } from 'next/server';
import axios from 'axios';
import NodeCache from 'node-cache';
import { isRealTimeTrading } from '@/lib/market-time';

const stockCache = new NodeCache({ stdTTL: 10, checkperiod: 20 });

// EastMoney API
const BASE_URL = 'http://push2.eastmoney.com/api/qt/clist/get';
const COMMON_PARAMS = {
  pn: 1,
  pz: 100, // Top 100 stocks
  po: 1, // Descending by change
  np: 1,
  ut: 'bd1d9ddb04089700cf9c27f6f7426281',
  fltt: 2,
  invt: 2,
  fid: 'f3', // Sort by Change Percent
  fields: 'f12,f13,f14,f2,f3,f4,f5,f6,f8,f62,f115,f152,f9', // f9 is PE (dynamic)
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const sort = searchParams.get('sort') || 'desc';
  const orderBy = searchParams.get('orderBy') || 'changePercent';
  
  if (!code) {
    return NextResponse.json({ error: 'Sector code is required' }, { status: 400 });
  }

  const cacheKey = `sector_stocks_${code}_${sort}_${orderBy}`;
  const isTrading = isRealTimeTrading();
  
  const cachedData = stockCache.get(cacheKey);
  if (cachedData) {
      if (!isTrading) return NextResponse.json(cachedData);
      return NextResponse.json(cachedData);
  }

  try {
    let fid = 'f3'; // Default Change Percent
    if (orderBy === 'price') fid = 'f2';
    if (orderBy === 'marketCap') fid = 'f20'; // Need to add f20 to fields
    if (orderBy === 'pe') fid = 'f9'; // PE
    if (orderBy === 'pb') fid = 'f23'; // Need to add f23

    // EastMoney Sector Code format: BK + code
    // Check if code already starts with BK to avoid duplication (e.g. BKBK0473)
    const fs = code.startsWith('BK') ? `b:${code}` : `b:BK${code}`;
    
    const params = {
      ...COMMON_PARAMS,
      fs,
      fid,
      po: sort === 'desc' ? 1 : 0,
      fields: 'f12,f13,f14,f2,f3,f4,f5,f6,f8,f9,f20,f21,f23,f100,f115,f152', // f9=PE(Dynamic), f115=PE(TTM), f23=PB
      _: Date.now(),
    };

    const res = await axios.get(BASE_URL, { params, timeout: 5000 });
    const data = res.data?.data?.diff;

    if (!data || !Array.isArray(data)) {
      // Sometimes empty sector or invalid code
      return NextResponse.json([], { status: 200 }); 
    }

    const stocks = data.map((item: any) => {
      // 模拟评级 (确定性随机)
      const codeNum = parseInt(item.f12.replace(/\D/g, '')) || 0;
      let rating = 3;
      if (item.f3 > 3) rating = 5;
      else if (item.f3 > 0) rating = 4;
      else if (item.f3 < -3) rating = 2;
      
      // 随机扰动
      if ((codeNum + new Date().getDate()) % 7 === 0) rating = Math.min(5, rating + 1);

      // 模拟亮点
      const highlights = [
        '业绩超预期', '机构重仓', '技术突破', '量价齐升', '低估值蓝筹', 
        '高成长潜力', '现金流充裕', '主力控盘', 'MACD金叉', '筹码集中'
      ];
      const highlight = highlights[codeNum % highlights.length];

      return {
        code: item.f12,
        name: item.f14,
        price: item.f2 || 0,
        changePercent: item.f3 || 0,
        changeAmount: item.f4 || 0,
        volume: item.f5 || 0,
        amount: item.f6 || 0,
        turnoverRate: item.f8 || 0,
        pe: item.f115 || item.f9 || 0, // Prefer TTM (f115), fallback to Dynamic (f9)
        pb: item.f23 || 0,
        marketCap: item.f20 || 0, // Total Market Cap
        marketType: item.f13,
        rating,
        highlight,
      };
    });

    const ttl = isTrading ? 10 : 86400;
    stockCache.set(cacheKey, stocks, ttl);

    return NextResponse.json(stocks);

  } catch (error: any) {
    console.error('Fetch Sector Stocks Error:', error.message);
    return NextResponse.json({ error: 'Failed to fetch sector stocks' }, { status: 500 });
  }
}
