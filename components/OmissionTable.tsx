
import React, { useMemo } from 'react';
import { LotteryRecord } from '../types';
import { calculateOmissionAnalysis } from '../services/analysisService';
import { ZODIAC_SIGNS } from '../constants';

interface OmissionTableProps {
  lotteryData: LotteryRecord[];
}

const OmissionTable: React.FC<OmissionTableProps> = ({ lotteryData }) => {
  const omissionData = useMemo(() => {
    return ZODIAC_SIGNS.map(zodiac => ({
      ...zodiac,
      ...calculateOmissionAnalysis(lotteryData, zodiac.name),
    })).sort((a,b) => b.currentOmission - a.currentOmission);
  }, [lotteryData]);

  const getPressureColor = (pressure: string) => {
    switch (pressure) {
      case '极高': return 'bg-red-500 text-white';
      case '高': return 'bg-orange-500 text-white';
      case '中': return 'bg-yellow-500 text-gray-900';
      case '低': return 'bg-green-500 text-white';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 h-full">
      <h2 className="text-xl font-bold text-white mb-4">遗漏值分析</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-300">
          <thead className="text-xs text-cyan-400 uppercase bg-gray-700">
            <tr>
              <th scope="col" className="px-4 py-3">生肖</th>
              <th scope="col" className="px-4 py-3">当前遗漏</th>
              <th scope="col" className="px-4 py-3">平均遗漏</th>
              <th scope="col" className="px-4 py-3">回补压力</th>
            </tr>
          </thead>
          <tbody>
            {omissionData.map(data => (
              <tr key={data.name} className="border-b border-gray-700 hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium whitespace-nowrap">{data.chinese} ({data.name})</td>
                <td className="px-4 py-3 font-bold text-lg">{data.currentOmission}</td>
                <td className="px-4 py-3">{data.avgOmission.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${getPressureColor(data.pressure)}`}>
                    {data.pressure}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OmissionTable;