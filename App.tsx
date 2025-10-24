
import React, { useState, useMemo } from 'react';
import { LotteryRecord, Zodiac, ZodiacName } from './types';
import { ZODIAC_NAMES, ZODIAC_SIGNS } from './constants';
import { generateInitialData } from './services/analysisService';
import HeatTable from './components/HeatTable';
import OmissionTable from './components/OmissionTable';
import CorrelationMatrix from './components/CorrelationMatrix';
import AdvancedMetrics from './components/AdvancedMetrics';
import DecisionMaker from './components/DecisionMaker';
import DataEntry from './components/DataEntry';
import { GithubIcon } from './components/Icons';

const App: React.FC = () => {
  const [lotteryData, setLotteryData] = useState<LotteryRecord[]>(() => generateInitialData(100));
  const [activeTab, setActiveTab] = useState('dashboard');

  const analysisData = useMemo(() => {
    const zodiacData = ZODIAC_NAMES.reduce((acc, zodiac) => {
        acc[zodiac] = {
            heat: null,
            omission: null,
            advanced: null
        };
        return acc;
    }, {} as any);

    return zodiacData;
  }, [lotteryData]);

  const addRecord = (newRecord: LotteryRecord) => {
    setLotteryData(prevData => [newRecord, ...prevData].sort((a, b) => b.drawPeriod - a.drawPeriod));
  };
  
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <div className="lg:col-span-2 xl:col-span-3"><HeatTable lotteryData={lotteryData} /></div>
            <div className="lg:col-span-1 xl:col-span-1"><OmissionTable lotteryData={lotteryData} /></div>
            <div className="lg:col-span-1 xl:col-span-2"><CorrelationMatrix lotteryData={lotteryData} /></div>
            <div className="lg:col-span-2 xl:col-span-3"><AdvancedMetrics lotteryData={lotteryData} /></div>
          </div>
        );
      case 'decision':
        return <DecisionMaker lotteryData={lotteryData} />;
      default:
        return <p>请选择一个标签页</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl md:text-4xl font-bold text-cyan-400 tracking-tight">
              生肖彩票智能中心
            </h1>
            <a href="https://github.com/gemini-pro-builder" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
              <GithubIcon className="w-8 h-8" />
            </a>
          </div>
          <p className="mt-2 text-gray-400">
            一个由AI驱动的生肖彩票数据分析与决策支持系统。
          </p>
        </header>

        <DataEntry onAddRecord={addRecord} lastPeriod={lotteryData[0]?.drawPeriod || 0} />
        
        <div className="my-6">
          <div className="border-b border-gray-700">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`${
                  activeTab === 'dashboard'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
              >
                分析仪表盘
              </button>
              <button
                onClick={() => setActiveTab('decision')}
                className={`${
                  activeTab === 'decision'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
              >
                人机协同决策器
              </button>
            </nav>
          </div>
        </div>

        <main>
          {renderContent()}
        </main>

        <footer className="text-center text-gray-500 mt-12 text-sm">
            <p>免责声明：本工具仅用于分析和教育目的。彩票有风险，投资需谨慎。</p>
            <p>&copy; {new Date().getFullYear()} 生肖智能. 版权所有.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;