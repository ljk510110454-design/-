
export type ZodiacName = 'rat' | 'ox' | 'tiger' | 'rabbit' | 'dragon' | 'snake' | 'horse' | 'goat' | 'monkey' | 'rooster' | 'dog' | 'pig';

export interface Zodiac {
  name: ZodiacName;
  chinese: string;
}

export interface LotteryRecord {
  id: number;
  drawDate: Date;
  drawPeriod: number;
  drawZodiacs: ZodiacName[];
  rat: boolean;
  ox: boolean;
  tiger: boolean;
  rabbit: boolean;
  dragon: boolean;
  snake: boolean;
  horse: boolean;
  goat: boolean;
  monkey: boolean;
  rooster: boolean;
  dog: boolean;
  pig: boolean;
}

export interface HeatAnalysis {
  count5: number;
  count10: number;
  count20: number;
  trend: '↗️' | '↘️' | '→';
  acceleration: number;
}

export interface OmissionAnalysis {
  currentOmission: number;
  avgOmission: number;
  omissionRatio: number;
  pressure: '极高' | '高' | '中' | '低';
}

export interface CorrelationPair {
    pair: [ZodiacName, ZodiacName];
    correlation: number;
}

export interface HeatColdIndex {
    heatColdIndex: number;
    warning: string | null;
}

export interface EnergyIndex {
    energyValue: number;
    coldDuration: number;
    freqChangeRate: number;
}

export interface TrendLifecycle {
    currentPhase: '启动期' | '主升期' | '衰退期' | '冷却期';
    nextPhase: '启动期' | '主升期' | '衰退期' | '冷却期';
}
