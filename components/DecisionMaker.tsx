
import React, { useMemo, useState } from 'react';
import { LotteryRecord, ZodiacName } from '../types';
import { calculateMultiPeriodHeat, calculateOmissionAnalysis, calculateCorrelationMatrix, generateCandidatePool } from '../services/analysisService';
import { ZODIAC_SIGNS, ZODIAC_NAMES } from '../constants';

interface DecisionMakerProps {
  lotteryData: LotteryRecord[];
}

const CandidateCard: React.FC<{ title: string; zodiacs: ZodiacName[]; color: string; adjustments: Record<ZodiacName, number>; onAdjust: (zodiac: ZodiacName, value: number) => void; reasons: Record<ZodiacName, string>; onReasonChange: (zodiac: ZodiacName, value: string) => void;}> = ({ title, zodiacs, color, adjustments, onAdjust, reasons, onReasonChange }) => {
    const getZodiacChinese = (name: ZodiacName) => ZODIAC_SIGNS.find(z => z.name === name)?.chinese || '';
    
    return (
        <div className="bg-gray-800 rounded-lg p-4">
            <h3 className={`text-lg font-bold mb-3 text-${color}-400`}>{title}</h3>
            {zodiacs.length > 0 ? (
                <ul className="space-y-3">
                    {zodiacs.map(zodiac => (
                        <li key={zodiac} className="bg-gray-700 p-3 rounded-md">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold text-lg">{getZodiacChinese(zodiac)} ({zodiac})</span>
                                <span className={`font-bold text-xl ${adjustments[zodiac] > 0 ? 'text-green-400' : adjustments[zodiac] < 0 ? 'text-red-400' : ''}`}>{adjustments[zodiac]}</span>
                            </div>
                            <input type="range" min="-10" max="10" value={adjustments[zodiac]} onChange={(e) => onAdjust(zodiac, parseInt(e.target.value, 10))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer" />
                             <input type="text" placeholder="调整原因 (可选)..." value={reasons[zodiac]} onChange={(e) => onReasonChange(zodiac, e.target.value)} className="w-full bg-gray-800 text-gray-200 border border-gray-600 rounded-md p-1.5 mt-2 text-xs focus:ring-cyan-500 focus:border-cyan-500" />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-400">此类别中没有候选生肖。</p>
            )}
        </div>
    );
};

const DecisionMaker: React.FC<DecisionMakerProps> = ({ lotteryData }) => {
  const [adjustments, setAdjustments] = useState<Record<ZodiacName, number>>(() => ZODIAC_NAMES.reduce((acc, z) => ({...acc, [z]: 0}), {} as Record<ZodiacName, number>));
  const [reasons, setReasons] = useState<Record<ZodiacName, string>>(() => ZODIAC_NAMES.reduce((acc, z) => ({...acc, [z]: ''}), {} as Record<ZodiacName, string>));
  const [totalInvestment, setTotalInvestment] = useState(100);

  const analysisResults = useMemo(() => {
    const heatAnalyses = ZODIAC_NAMES.reduce((acc, z) => ({...acc, [z]: calculateMultiPeriodHeat(lotteryData, z)}), {} as Record<ZodiacName, any>);
    const omissionAnalyses = ZODIAC_NAMES.reduce((acc, z) => ({...acc, [z]: calculateOmissionAnalysis(lotteryData, z)}), {} as Record<ZodiacName, any>);
    const correlationPairs = calculateCorrelationMatrix(lotteryData);
    const candidatePool = generateCandidatePool(lotteryData, heatAnalyses, omissionAnalyses, correlationPairs);
    return { heatAnalyses, omissionAnalyses, candidatePool };
  }, [lotteryData]);

  const handleAdjust = (zodiac: ZodiacName, value: number) => {
    setAdjustments(prev => ({ ...prev, [zodiac]: value }));
  };
  const handleReasonChange = (zodiac: ZodiacName, value: string) => {
    setReasons(prev => ({ ...prev, [zodiac]: value }));
  };


  const finalPortfolio = useMemo(() => {
    const allCandidates = new Set([...analysisResults.candidatePool.strongHot, ...analysisResults.candidatePool.startingCold, ...analysisResults.candidatePool.goldenPartners]);
    
    const scoredCandidates = Array.from(allCandidates).map(zodiac => {
        const heat = analysisResults.heatAnalyses[zodiac];
        const omission = analysisResults.omissionAnalyses[zodiac];
        let machineScore = (heat.count10 * 1.5) + (heat.acceleration * 5) + (omission.omissionRatio * 3);
        const finalScore = machineScore + adjustments[zodiac];
        return { zodiac, machineScore, finalScore };
    }).filter(c => c.finalScore > 0);

    const totalScore = scoredCandidates.reduce((sum, c) => sum + c.finalScore, 0);

    return scoredCandidates.map(c => ({
        ...c,
        investmentRatio: totalScore > 0 ? c.finalScore / totalScore : 0,
        investmentAmount: totalScore > 0 ? (c.finalScore / totalScore) * totalInvestment : 0,
    })).sort((a,b) => b.finalScore - a.finalScore);
  }, [analysisResults, adjustments, totalInvestment]);
  
  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CandidateCard title="强势热门" zodiacs={analysisResults.candidatePool.strongHot} color="green" adjustments={adjustments} onAdjust={handleAdjust} reasons={reasons} onReasonChange={handleReasonChange} />
            <CandidateCard title="启动冷门" zodiacs={analysisResults.candidatePool.startingCold} color="blue" adjustments={adjustments} onAdjust={handleAdjust} reasons={reasons} onReasonChange={handleReasonChange} />
            <CandidateCard title="黄金搭档" zodiacs={analysisResults.candidatePool.goldenPartners} color="yellow" adjustments={adjustments} onAdjust={handleAdjust} reasons={reasons} onReasonChange={handleReasonChange} />
        </div>
        <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4">投资组合构建器</h2>
             <div className="mb-4">
                <label htmlFor="totalInvestment" className="block text-sm font-medium text-gray-300 mb-1">总投资金额</label>
                <input
                    type="number"
                    id="totalInvestment"
                    value={totalInvestment}
                    onChange={(e) => setTotalInvestment(Number(e.target.value))}
                    className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5"
                />
            </div>
            <table className="w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-cyan-400 uppercase bg-gray-700">
                    <tr>
                        <th className="px-4 py-3">生肖</th>
                        <th className="px-4 py-3">最终得分</th>
                        <th className="px-4 py-3">投资比例</th>
                        <th className="px-4 py-3">投资金额</th>
                    </tr>
                </thead>
                <tbody>
                    {finalPortfolio.map(item => (
                        <tr key={item.zodiac} className="border-b border-gray-700 hover:bg-gray-700/50">
                            <td className="px-4 py-3 font-bold">{ZODIAC_SIGNS.find(z => z.name === item.zodiac)?.chinese} ({item.zodiac})</td>
                            <td className="px-4 py-3">{item.finalScore.toFixed(2)}</td>
                            <td className="px-4 py-3">{(item.investmentRatio * 100).toFixed(2)}%</td>
                            <td className="px-4 py-3 font-semibold text-cyan-300">¥{item.investmentAmount.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default DecisionMaker;