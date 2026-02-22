import { NextResponse } from 'next/server';

// 模拟 32 个角色 (板块专属)
const SECTOR_ROLES = [
  { id: 'macro_1', name: '宏观策略师', category: '宏观' },
  { id: 'industry_1', name: '产业链研究员', category: '行业' },
  { id: 'policy_1', name: '政策解读专家', category: '政策' },
  { id: 'capital_1', name: '北向资金追踪师', category: '资金' },
  { id: 'capital_2', name: '游资席位解码员', category: '资金' },
  { id: 'sentiment_1', name: '市场情绪分析师', category: '情绪' },
  { id: 'valuation_1', name: '行业估值专家', category: '估值' },
  { id: 'technical_1', name: '板块轮动猎手', category: '技术' },
  { id: 'risk_1', name: '系统性风险预警员', category: '风控' },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const name = searchParams.get('name') || '该板块';

  if (!code) {
    return NextResponse.json({ error: 'Sector code is required' }, { status: 400 });
  }

  // 模拟耗时操作 (实际场景可能是调用 LLM)
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 根据代码生成确定性的随机数据
  // Use simple hash of string code
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = ((hash << 5) - hash) + code.charCodeAt(i);
    hash |= 0;
  }
  const codeNum = Math.abs(hash);
  
  const score = 65 + (codeNum % 30); // 65-95分
  const starRating = Math.floor(score / 20); // 3-5星

  const report = {
    code,
    name,
    generatedAt: new Date().toISOString(),
    overall: {
      score,
      rating: starRating,
      riskLevel: score > 85 ? 'R2 低风险' : score > 75 ? 'R3 中风险' : 'R4 高风险',
      summary: `基于32个AI投研角色的深度扫描，${name}板块当前综合得分 ${score} 分。${
        score > 85 ? '行业景气度高涨，资金持续流入，属于当前市场核心主线。' : 
        score > 75 ? '具备一定政策催化，但资金分歧较大，建议关注前排龙头。' : 
        '处于退潮期或震荡磨底阶段，上方套牢盘较重，建议谨慎参与。'
      }`
    },
    dimensions: [
      {
        name: '景气度与政策',
        score: 70 + (codeNum % 25),
        analysis: score > 80 
            ? '国家战略重点扶持方向，产业链上下游订单饱满，业绩释放确定性强。'
            : '行业处于成熟期，政策面中性，主要看存量博弈和细分结构性机会。',
        roles: ['产业链研究员', '政策解读专家']
      },
      {
        name: '资金面分析',
        score: 60 + (codeNum % 35),
        analysis: score > 75
            ? '主力资金连续净流入，北向资金加仓明显，机构与游资形成合力。'
            : '资金呈现净流出状态，获利盘兑现意愿强烈，承接力度一般。',
        roles: ['北向资金追踪师', '游资席位解码员']
      },
      {
        name: '估值与情绪',
        score: 65 + (codeNum % 30),
        analysis: score > 80
            ? '市场情绪高涨，板块成交额占比提升，估值虽有修复但仍具性价比。'
            : '情绪趋于谨慎，估值分位数处于历史高位，需警惕回调风险。',
        roles: ['市场情绪分析师', '行业估值专家']
      },
      {
        name: '技术面形态',
        score: 70 + (codeNum % 20),
        analysis: '指数站上20日均线，MACD水上金叉，上升通道保持完好。',
        roles: ['板块轮动猎手']
      }
    ],
    advice: {
      strategy: score > 80 ? '积极做多' : score > 70 ? '低吸高抛' : '防守为主',
      buyPoint: '回踩5日线不破',
      sellPoint: '乖离率过大时减仓',
      stopLoss: '跌破平台下沿'
    },
    topStocks: [
        { name: '龙头A', reason: '机构重仓 + 业绩超预期' },
        { name: '先锋B', reason: '游资主攻 + 题材纯正' }
    ]
  };

  return NextResponse.json(report);
}