import { NextResponse } from 'next/server';

// 模拟 32 个角色
const ROLES = [
  { id: 'macro_1', name: '宏观经济分析师', category: '宏观与行业' },
  { id: 'industry_1', name: '行业首席研究员', category: '宏观与行业' },
  { id: 'policy_1', name: '政策解读专家', category: '宏观与行业' },
  { id: 'fundamental_1', name: '财务审计专家', category: '基本面' },
  { id: 'fundamental_2', name: '估值建模师', category: '基本面' },
  { id: 'fundamental_3', name: '公司治理顾问', category: '基本面' },
  { id: 'technical_1', name: 'K线形态大师', category: '技术面' },
  { id: 'technical_2', name: '趋势跟踪交易员', category: '技术面' },
  { id: 'technical_3', name: '量价关系分析师', category: '技术面' },
  { id: 'capital_1', name: '主力资金追踪师', category: '资金面' },
  { id: 'capital_2', name: '龙虎榜解码员', category: '资金面' },
  { id: 'risk_1', name: '黑天鹅预警员', category: '风控' },
  // ... 更多角色可按需添加，此处简化
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'Stock code is required' }, { status: 400 });
  }

  // 模拟耗时操作 (实际场景可能是调用 LLM)
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 根据代码生成确定性的随机数据
  const codeNum = parseInt(code.replace(/\D/g, '')) || 0;
  const score = 60 + (codeNum % 35); // 60-95分
  const starRating = Math.floor(score / 20); // 3-5星

  const report = {
    code,
    generatedAt: new Date().toISOString(),
    overall: {
      score,
      rating: starRating,
      riskLevel: score > 80 ? 'R2 低风险' : score > 70 ? 'R3 中风险' : 'R4 中高风险',
      summary: `基于32个AI投研角色的深度交叉验证，该标的综合得分 ${score} 分。${
        score > 80 ? '基本面稳健，资金关注度高，建议重点关注。' : 
        score > 70 ? '短期存在博弈机会，但需警惕行业波动风险。' : 
        '基本面存在瑕疵，技术面破位，建议暂时观望。'
      }`
    },
    dimensions: [
      {
        name: '宏观与行业',
        score: 75 + (codeNum % 20),
        analysis: '行业处于复苏周期，政策面偏暖，但受汇率波动影响，出口预期有所下调。',
        roles: ['宏观经济分析师', '行业首席研究员']
      },
      {
        name: '公司基本面',
        score: 70 + (codeNum % 25),
        analysis: '营收保持增长，但净利润增速放缓。应收账款周转天数增加，需关注现金流健康度。',
        roles: ['财务审计专家', '估值建模师']
      },
      {
        name: '技术与资金',
        score: 65 + (codeNum % 30),
        analysis: '日线级别MACD金叉，均线系统呈多头排列。主力资金连续3日净流入，筹码锁定良好。',
        roles: ['K线形态大师', '主力资金追踪师']
      },
      {
        name: '风险预警',
        score: 85 - (codeNum % 15), // 分数越低风险越高
        analysis: '主要风险在于原材料价格上涨导致毛利率承压，以及大股东减持预期。',
        roles: ['黑天鹅预警员']
      }
    ],
    advice: {
      strategy: score > 75 ? '逢低吸纳' : '区间操作',
      buyPoint: '20日均线附近',
      sellPoint: '前期高点压力位',
      stopLoss: '跌破60日均线'
    }
  };

  return NextResponse.json(report);
}
