// 交易状态枚举
export enum MarketStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  PRE_MARKET = 'PRE_MARKET',
  POST_MARKET = 'POST_MARKET',
  HOLIDAY = 'HOLIDAY',
}

// 简单的节假日判断（示例，实际应从配置或API获取）
const HOLIDAYS = [
  '2024-01-01', // 元旦
  '2024-02-09', // 除夕
  '2024-02-12', // 春节
  '2024-02-13', // 春节
  '2024-02-14', // 春节
  '2024-02-15', // 春节
  '2024-02-16', // 春节
  '2024-04-04', // 清明
  '2024-04-05', // 清明
  '2024-05-01', // 劳动节
  '2024-05-02', // 劳动节
  '2024-05-03', // 劳动节
  '2024-06-10', // 端午节
  '2024-09-16', // 中秋节
  '2024-09-17', // 中秋节
  '2024-10-01', // 国庆节
  '2024-10-02', // 国庆节
  '2024-10-03', // 国庆节
  '2024-10-04', // 国庆节
  '2024-10-07', // 国庆节
  // 2025年节假日需后续更新
  '2025-01-01', // 元旦
];

// 获取当前北京时间
function getBeijingTime(): Date {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 3600000 * 8); // UTC+8
}

// 判断是否为交易时间
export function getMarketStatus(): { status: MarketStatus; message: string } {
  const now = getBeijingTime();
  const day = now.getDay(); // 0 is Sunday, 6 is Saturday
  const hour = now.getHours();
  const minute = now.getMinutes();
  const dateStr = now.toISOString().split('T')[0];

  // 1. 周末休市
  if (day === 0 || day === 6) {
    return { status: MarketStatus.CLOSED, message: '周末休市' };
  }

  // 2. 节假日休市
  if (HOLIDAYS.includes(dateStr)) {
    return { status: MarketStatus.HOLIDAY, message: '节假日休市' };
  }

  // 3. 交易时间判断
  // 9:15-9:25 集合竞价 (归为盘前)
  // 9:30-11:30 上午盘
  // 13:00-15:00 下午盘
  
  const timeValue = hour * 100 + minute;

  if (timeValue >= 930 && timeValue <= 1130) {
    return { status: MarketStatus.OPEN, message: '交易中' };
  }

  if (timeValue >= 1300 && timeValue < 1500) {
    return { status: MarketStatus.OPEN, message: '交易中' };
  }

  if (timeValue >= 915 && timeValue < 930) {
    return { status: MarketStatus.PRE_MARKET, message: '盘前竞价' };
  }

  if (timeValue >= 1500 && timeValue <= 1530) {
    return { status: MarketStatus.POST_MARKET, message: '盘后交易' }; // 科创板盘后固定价格交易等
  }

  // 午间休市
  if (timeValue > 1130 && timeValue < 1300) {
    return { status: MarketStatus.CLOSED, message: '午间休市' };
  }

  // 其他时间均为休市
  return { status: MarketStatus.CLOSED, message: '已收盘' };
}

// 是否处于产生实时数据的时段（仅 9:30-11:30, 13:00-15:00）
export function isRealTimeTrading(): boolean {
  const { status } = getMarketStatus();
  return status === MarketStatus.OPEN;
}
