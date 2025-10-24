
import React, { useState } from 'react';
import { LotteryRecord, ZodiacName } from '../types';
import { ZODIAC_SIGNS } from '../constants';

interface DataEntryProps {
  onAddRecord: (record: LotteryRecord) => void;
  lastPeriod: number;
}

const DataEntry: React.FC<DataEntryProps> = ({ onAddRecord, lastPeriod }) => {
  const [selectedZodiacs, setSelectedZodiacs] = useState<Set<ZodiacName>>(new Set());

  const toggleZodiac = (zodiac: ZodiacName) => {
    setSelectedZodiacs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(zodiac)) {
        newSet.delete(zodiac);
      } else {
        if (newSet.size < 7) {
          newSet.add(zodiac);
        }
      }
      return newSet;
    });
  };

  const handleAddRecord = () => {
    if (selectedZodiacs.size !== 7) {
      alert('请选择正好7个生肖。');
      return;
    }
    // Fix: Explicitly type `drawZodiacs` to correct a type inference issue where it was inferred as `unknown[]`.
    const drawZodiacs: ZodiacName[] = Array.from(selectedZodiacs);
    const newRecord: LotteryRecord = {
      id: Date.now(),
      drawDate: new Date(),
      drawPeriod: lastPeriod + 1,
      drawZodiacs,
      rat: drawZodiacs.includes('rat'),
      ox: drawZodiacs.includes('ox'),
      tiger: drawZodiacs.includes('tiger'),
      rabbit: drawZodiacs.includes('rabbit'),
      dragon: drawZodiacs.includes('dragon'),
      snake: drawZodiacs.includes('snake'),
      horse: drawZodiacs.includes('horse'),
      goat: drawZodiacs.includes('goat'),
      monkey: drawZodiacs.includes('monkey'),
      rooster: drawZodiacs.includes('rooster'),
      dog: drawZodiacs.includes('dog'),
      pig: drawZodiacs.includes('pig'),
    };
    onAddRecord(newRecord);
    setSelectedZodiacs(new Set());
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
      <h3 className="text-lg font-bold text-white mb-3">添加新的开奖记录</h3>
      <div className="mb-4">
        <p className="text-sm text-gray-400">选择第 {lastPeriod + 1} 期的7个中奖生肖：</p>
        <div className="grid grid-cols-6 md:grid-cols-12 gap-2 mt-2">
          {ZODIAC_SIGNS.map(zodiac => (
            <button
              key={zodiac.name}
              onClick={() => toggleZodiac(zodiac.name)}
              className={`p-2 rounded-md text-center transition-colors text-sm font-bold ${
                selectedZodiacs.has(zodiac.name)
                  ? 'bg-cyan-500 text-white ring-2 ring-cyan-300'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              {zodiac.chinese}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium text-gray-300">{selectedZodiacs.size} / 7 已选择</p>
        <button
          onClick={handleAddRecord}
          disabled={selectedZodiacs.size !== 7}
          className="px-4 py-2 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          添加记录
        </button>
      </div>
    </div>
  );
};

export default DataEntry;