import { NextResponse } from 'next/server';
import axios from 'axios';
import NodeCache from 'node-cache';
import { isRealTimeTrading } from '@/lib/market-time';

// Cache configuration
const sectorCache = new NodeCache({ stdTTL: 30, checkperiod: 60 });

// EastMoney API Configuration
const BASE_URL = 'http://push2.eastmoney.com/api/qt/clist/get';
const COMMON_PARAMS = {
  pn: 1,
  pz: 50, // Top 50 sectors
  po: 1, // Descending
  np: 1,
  ut: 'bd1d9ddb04089700cf9c27f6f7426281',
  fltt: 2,
  invt: 2,
  fid: 'f3', // Sort by Change Percent
  fields: 'f12,f14,f2,f3,f4,f5,f6,f128,f136,f104,f105,f62,f115,f152', // Code, Name, Price, Change%, ChangeAmt, Vol, Amt, LeadStockName, LeadStockChange, UpCount, DownCount, Inflow, PE, PB
};

// Sector Type Mapping
const SECTOR_TYPES: Record<string, string> = {
  industry: 'm:90 t:2 f:!50',
  concept: 'm:90 t:3 f:!50',
  region: 'm:90 t:1 f:!50',
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'industry';
  const sort = searchParams.get('sort') || 'desc';
  const orderBy = searchParams.get('orderBy') || 'changePercent';
  
  // Validate type
  const fs = SECTOR_TYPES[type];
  if (!fs) {
    return NextResponse.json({ error: 'Invalid sector type' }, { status: 400 });
  }

  // Cache Key
  const cacheKey = `sector_rank_${type}_${sort}_${orderBy}`;
  
  // Check Cache
  const cachedData = sectorCache.get(cacheKey);
  const isTrading = isRealTimeTrading();

  if (cachedData) {
      if (!isTrading) {
          return NextResponse.json(cachedData);
      }
      // If trading, we might still use cache if it's fresh enough (handled by stdTTL)
      return NextResponse.json(cachedData);
  }

  try {
    // Map orderBy to EastMoney field ID
    let fid = 'f3'; // Default Change Percent
    if (orderBy === 'amount') fid = 'f6';
    if (orderBy === 'volume') fid = 'f5';
    if (orderBy === 'inflow') fid = 'f62';
    if (orderBy === 'turnover') fid = 'f8'; // Need to add f8 if we want turnover rate sorting

    const params = {
      ...COMMON_PARAMS,
      fs,
      fid,
      po: sort === 'desc' ? 1 : 0,
      fields: 'f12,f13,f14,f2,f3,f4,f5,f6,f8,f62,f104,f105,f128,f136,f115,f152', // Added f8 (turnover), f13 (market type)
      _: Date.now(),
    };

    const res = await axios.get(BASE_URL, { params, timeout: 5000 });
    const data = res.data?.data?.diff;

    if (!data || !Array.isArray(data)) {
      return NextResponse.json({ error: 'No data found' }, { status: 404 });
    }

    // Transform Data
    const sectors = data.map((item: any) => {
      // 模拟 32 角色分析数据 (确定性随机)
      const codeNum = parseInt(item.f12.replace(/\D/g, '')) || 0;
      const change = item.f3 || 0;
      
      // 模拟星级 (3-5星)
      // 涨幅越高，星级倾向越高，但也受随机因子影响
      let rating = 3;
      if (change > 2) rating = 5;
      else if (change > 0) rating = 4;
      else if (change < -2) rating = 2;
      
      // 确定性随机调整
      if ((codeNum + new Date().getDate()) % 3 === 0) rating = Math.min(5, rating + 1);
      if ((codeNum + new Date().getDate()) % 5 === 0) rating = Math.max(1, rating - 1);

      // 模拟标签
      const tagsPool = ['高景气', '政策催化', '情绪高潮', '低估值', '超跌反弹', '资金流入', '机构抱团', '业绩预增'];
      const riskTagsPool = ['高风险', '获利回吐', '技术破位', '情绪过热'];
      const tags = [];
      
      // 根据数据特征打标
      if (change > 3) tags.push('情绪高潮');
      if (item.f62 > 500000000) tags.push('机构抱团');
      else if (item.f62 > 100000000) tags.push('资金流入');
      else if (item.f62 < -500000000) tags.push('获利回吐');
      
      if (item.f115 < 20 && item.f115 > 0) tags.push('低估值');
      if (item.f115 > 60) tags.push('高估值');
      
      // 随机补一个特色标签
      tags.push(tagsPool[codeNum % tagsPool.length]);
      
      // 风险等级
      let riskLevel = 'R3';
      if (Math.abs(change) > 5) riskLevel = 'R5'; // 高波动
      else if (Math.abs(change) > 3) riskLevel = 'R4';
      else if (item.f115 < 15 && item.f115 > 0) riskLevel = 'R2'; // 低估值低风险

      // 一句话解读 (模拟32角色分析结论)
      const reasons = [
        'AI应用落地催化，板块业绩预期上修，资金持续流入',
        '受宏观流动性宽松影响，资金高低切换，低位补涨',
        '行业处于复苏周期，主力资金持续净流入，龙头效应显著',
        '政策面重大利好，机构席位大举买入，短线情绪高涨',
        '前期超跌反弹，短期技术面有修复需求，关注上方压力',
        '受外围市场波动影响，避险情绪升温，防御属性凸显',
        '财报季业绩不及预期，资金选择获利了结，注意回调风险',
        '产业链上游涨价传导，中游利润增厚，景气度提升',
        '国产替代进程加速，政策扶持力度加大，中长线逻辑清晰'
      ];
      const analysis = reasons[codeNum % reasons.length];

      return {
        code: item.f12,
        name: item.f14,
        price: item.f2,
        changePercent: item.f3,
        changeAmount: item.f4,
        volume: item.f5,
        amount: item.f6,
        turnoverRate: item.f8,
        netInflow: item.f62,
        upCount: item.f104,
        downCount: item.f105,
        leadStockName: item.f128,
        leadStockChange: item.f136,
        pe: item.f115, // TTM
        pb: item.f152,
        marketType: item.f13,
        // 新增 32 角色模拟字段
        rating,
        tags: Array.from(new Set(tags)).slice(0, 3), // 去重取前3
        riskLevel,
        analysis,
      };
    });

    // Set Cache
    // Trading hours: 30 seconds
    // Non-trading hours: 24 hours
    const ttl = isTrading ? 30 : 86400;
    sectorCache.set(cacheKey, sectors, ttl);

    return NextResponse.json(sectors);

  } catch (error: any) {
    console.error('Fetch Sector Rank Error:', error.message);
    return NextResponse.json({ error: 'Failed to fetch sector data' }, { status: 500 });
  }
}
