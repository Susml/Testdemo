import { NextResponse } from 'next/server';
import axios from 'axios';
import NodeCache from 'node-cache';

const screenerCache = new NodeCache({ stdTTL: 60 });

// Mock data generator for screener results
const generateScreenedStocks = (strategy: string) => {
  const count = Math.floor(Math.random() * 10) + 5; // 5-15 stocks
  const stocks = [];
  
  for (let i = 0; i < count; i++) {
    const code = Math.floor(Math.random() * 600000).toString().padStart(6, '60');
    const price = (Math.random() * 100 + 10).toFixed(2);
    const change = (Math.random() * 10 - 4).toFixed(2); // -4% to +6%
    
    let reason = '';
    if (strategy === 'growth') reason = '净利润同比增长超50%，行业景气度高';
    else if (strategy === 'value') reason = 'PE(TTM)低于10倍，股息率超4%';
    else if (strategy === 'technical') reason = 'MACD金叉，放量突破年线';
    else reason = '综合评分高达92分，主力资金持续流入';

    stocks.push({
      code,
      name: `示例股票${String.fromCharCode(65 + i)}`,
      price: Number(price),
      changePercent: Number(change),
      pe: (Math.random() * 50 + 5).toFixed(2),
      pb: (Math.random() * 5 + 1).toFixed(2),
      marketCap: (Math.random() * 1000 + 50).toFixed(0), // 亿
      reason,
      rating: Math.floor(Math.random() * 2) + 4 // 4 or 5 stars
    });
  }
  return stocks;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const strategy = searchParams.get('strategy') || 'all';
  
  // Try cache
  const cacheKey = `screener_${strategy}`;
  const cached = screenerCache.get(cacheKey);
  if (cached) return NextResponse.json(cached);

  // Generate mock data
  const data = generateScreenedStocks(strategy);
  
  screenerCache.set(cacheKey, data);
  
  return NextResponse.json(data);
}