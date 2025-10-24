
import React, { useMemo } from 'react';
import { LotteryRecord } from '../types';
import { calculateHeatColdIndex, calculateEnergyIndex, analyzeTrendLifecycle } from '../services/analysisService';
import { ZODIAC_SIGNS } from '../constants';

interface AdvancedMetricsProps {
  lotteryData: LotteryRecord[];
}

const AdvancedMetrics: React.FC<AdvancedMetricsProps> = ({ lotteryData }) => {
  const metricsData = useMemo(() => {
    return ZODIAC_SIGNS.map(zodiac => ({
      ...zodiac,
      heatCold: calculateHeatColdIndex(lotteryData, zodiac.name),
      energy: calculateEnergyIndex(lotteryData, zodiac.name),
      lifecycle: analyzeTrendLifecycle(lotteryData, zodiac.name),
    })).sort((a,b) => b.energy.energyValue - a.energy.energyValue);
  }, [lotteryData]);

  const getLifecycleColor = (phase: string) => {
      switch(phase) {
          case '启动期': return 'text-green-400';
          case '主升期': return 'text-cyan-400';
          case '衰退期': return 'text-yellow-400';
          case '冷却期': return 'text-gray-400';
          default: return '';
      }
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">高级机器指标</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-cyan-400 uppercase bg-gray-700">
            <tr>
              <th scope="col" className="px-4 py-3">生肖</th>
              <th scope="col" className="px-4 py-3">冷热指数 (预警)</th>
              <th scope="col" className="px-4 py-3">能量指数</th>
              <th scope="col" className="px-4 py-3">趋势生命周期</th>
            </tr>
          </thead>
          <tbody>
            {metricsData.map(data => (
              <tr key={data.name} className="border-b border-gray-700 hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium whitespace-nowrap">{data.chinese} ({data.name})</td>
                <td className="px-4 py-3">
                  <span className={`${data.heatCold.warning ? 'font-bold text-red-400' : ''}`}>
                    {data.heatCold.heatColdIndex.toFixed(2)}
                    {data.heatCold.warning && ` (${data.heatCold.warning})`}
                  </span>
                </td>
                <td className="px-4 py-3">{data.energy.energyValue.toFixed(0)}</td>
                <td className="px-4 py-3 font-semibold">
                    <span className={getLifecycleColor(data.lifecycle.currentPhase)}>{data.lifecycle.currentPhase}</span>
                    {data.lifecycle.currentPhase !== data.lifecycle.nextPhase && 
                        <span className="text-gray-400"> → <span className={getLifecycleColor(data.lifecycle.nextPhase)}>{data.lifecycle.nextPhase}</span></span>
                    }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdvancedMetrics;