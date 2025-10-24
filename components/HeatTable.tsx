
import React, { useMemo } from 'react';
import { LotteryRecord } from '../types';
import { calculateMultiPeriodHeat } from '../services/analysisService';
import { ZODIAC_SIGNS } from '../constants';

interface HeatTableProps {
  lotteryData: LotteryRecord[];
}

const HeatTable: React.FC<HeatTableProps> = ({ lotteryData }) => {
  const heatData = useMemo(() => {
    return ZODIAC_SIGNS.map(zodiac => ({
      ...zodiac,
      ...calculateMultiPeriodHeat(lotteryData, zodiac.name),
    })).sort((a,b) => b.count10 - a.count10);
  }, [lotteryData]);

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">多周期热度对比</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-cyan-400 uppercase bg-gray-700">
            <tr>
              <th scope="col" className="px-4 py-3">生肖</th>
              <th scope="col" className="px-4 py-3">5期出现次数</th>
              <th scope="col" className="px-4 py-3">10期出现次数</th>
              <th scope="col" className="px-4 py-3">20期出现次数</th>
              <th scope="col" className="px-4 py-3">趋势</th>
              <th scope="col" className="px-4 py-3">加速度</th>
            </tr>
          </thead>
          <tbody>
            {heatData.map(data => (
              <tr key={data.name} className="border-b border-gray-700 hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium whitespace-nowrap">{data.chinese} ({data.name})</td>
                <td className="px-4 py-3">{data.count5}</td>
                <td className="px-4 py-3 font-bold">{data.count10}</td>
                <td className="px-4 py-3">{data.count20}</td>
                <td className="px-4 py-3 text-lg">{data.trend}</td>
                <td className={`px-4 py-3 font-semibold ${data.acceleration > 1.1 ? 'text-green-400' : data.acceleration < 0.9 ? 'text-red-400' : ''}`}>
                  {data.acceleration.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HeatTable;