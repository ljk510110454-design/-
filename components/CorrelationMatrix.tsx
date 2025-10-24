
import React, { useMemo } from 'react';
import { LotteryRecord } from '../types';
import { calculateCorrelationMatrix } from '../services/analysisService';
import { ZODIAC_SIGNS } from '../constants';

interface CorrelationMatrixProps {
  lotteryData: LotteryRecord[];
}

const CorrelationMatrix: React.FC<CorrelationMatrixProps> = ({ lotteryData }) => {
  const highCorrelationPairs = useMemo(() => {
    const allPairs = calculateCorrelationMatrix(lotteryData);
    return allPairs.filter(p => p.correlation > 0.3).slice(0, 15);
  }, [lotteryData]);

  const getZodiacChinese = (name: string) => ZODIAC_SIGNS.find(z => z.name === name)?.chinese || '';

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 h-full">
      <h2 className="text-xl font-bold text-white mb-4">高相关性组合 (同现率 > 30%)</h2>
      <p className="text-xs text-gray-400 mb-4">显示同一次开奖中共同出现概率最高的15个组合。</p>
      <div className="overflow-y-auto h-96 pr-2">
        <ul className="space-y-3">
          {highCorrelationPairs.map(({ pair, correlation }, index) => (
            <li key={index} className="flex items-center justify-between bg-gray-700/50 p-3 rounded-md">
              <div className="flex items-center space-x-3">
                 <span className="font-mono text-sm text-gray-500">{String(index + 1).padStart(2, '0')}</span>
                 <div className="flex text-lg">
                    <span className="font-bold">{getZodiacChinese(pair[0])}</span>
                    <span className="mx-2 text-cyan-400">+</span>
                    <span className="font-bold">{getZodiacChinese(pair[1])}</span>
                 </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-gray-600 rounded-full h-2.5">
                  <div className="bg-cyan-400 h-2.5 rounded-full" style={{ width: `${correlation * 100}%` }}></div>
                </div>
                <span className="font-semibold text-cyan-300 w-16 text-right">
                  {(correlation * 100).toFixed(1)}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CorrelationMatrix;