
import { LotteryRecord, ZodiacName, HeatAnalysis, OmissionAnalysis, CorrelationPair, HeatColdIndex, EnergyIndex, TrendLifecycle } from '../types';
import { ZODIAC_NAMES } from '../constants';

// --- Data Generation ---
export const generateInitialData = (numRecords: number): LotteryRecord[] => {
    const data: LotteryRecord[] = [];
    let currentDate = new Date();
    for (let i = 0; i < numRecords; i++) {
        const drawPeriod = new Date().getFullYear() * 1000 + (numRecords - i);
        currentDate.setDate(currentDate.getDate() - (i % 3 === 0 ? 2 : 1)); // Simulate varying days
        
        const shuffledZodiacs = [...ZODIAC_NAMES].sort(() => 0.5 - Math.random());
        const drawZodiacs = shuffledZodiacs.slice(0, 7);

        const record: LotteryRecord = {
            id: i + 1,
            drawDate: new Date(currentDate),
            drawPeriod,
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
        data.push(record);
    }
    return data.sort((a,b) => b.drawPeriod - a.drawPeriod);
};

// --- Core Analysis Functions ---

const getRecordsByPeriod = (data: LotteryRecord[], period: number) => {
    return data.slice(0, period);
};

export const calculateMultiPeriodHeat = (zodiacData: LotteryRecord[], zodiac: ZodiacName): HeatAnalysis => {
    const period5 = getRecordsByPeriod(zodiacData, 5);
    const period10 = getRecordsByPeriod(zodiacData, 10);
    const period20 = getRecordsByPeriod(zodiacData, 20);

    const count5 = period5.filter(r => r[zodiac]).length;
    const count10 = period10.filter(r => r[zodiac]).length;
    const count20 = period20.filter(r => r[zodiac]).length;

    const avg5 = count5 / 5;
    const avg10 = count10 / 10;
    
    let trend: '↗️' | '↘️' | '→' = '→';
    if (avg5 > avg10) trend = '↗️';
    if (avg5 < avg10) trend = '↘️';

    const acceleration = avg10 > 0 ? avg5 / avg10 : (avg5 > 0 ? 999 : 0);

    return { count5, count10, count20, trend, acceleration };
};

export const calculateOmissionAnalysis = (zodiacData: LotteryRecord[], zodiac: ZodiacName): OmissionAnalysis => {
    let currentOmission = 0;
    for (const record of zodiacData) {
        if (!record[zodiac]) {
            currentOmission++;
        } else {
            break;
        }
    }

    const totalRecords = zodiacData.length;
    const totalAppearances = zodiacData.filter(r => r[zodiac]).length;
    const avgOmission = totalAppearances > 0 ? (totalRecords - totalAppearances) / totalAppearances : totalRecords;
    const omissionRatio = avgOmission > 0 ? currentOmission / avgOmission : (currentOmission > 0 ? 999 : 0);
    
    let pressure: '极高' | '高' | '中' | '低' = '低';
    if (omissionRatio > 1.5) pressure = "极高";
    else if (omissionRatio > 1.2) pressure = "高";
    else if (omissionRatio > 0.8) pressure = "中";

    return { currentOmission, avgOmission, omissionRatio, pressure };
};

export const calculateCorrelationMatrix = (zodiacData: LotteryRecord[]): CorrelationPair[] => {
    const correlationMatrix: { [key: string]: number } = {};
    const totalRecords = zodiacData.length;

    for (let i = 0; i < ZODIAC_NAMES.length; i++) {
        for (let j = i + 1; j < ZODIAC_NAMES.length; j++) {
            const z1 = ZODIAC_NAMES[i];
            const z2 = ZODIAC_NAMES[j];
            
            const coOccurrence = zodiacData.filter(r => r[z1] && r[z2]).length;
            const correlation = totalRecords > 0 ? coOccurrence / totalRecords : 0;
            correlationMatrix[`${z1}-${z2}`] = correlation;
        }
    }
    
    const pairs: CorrelationPair[] = Object.entries(correlationMatrix).map(([pairKey, correlation]) => ({
        pair: pairKey.split('-') as [ZodiacName, ZodiacName],
        correlation,
    }));

    return pairs.sort((a,b) => b.correlation - a.correlation);
};


// --- Advanced Metrics ---

export const calculateHeatColdIndex = (zodiacData: LotteryRecord[], zodiac: ZodiacName): HeatColdIndex => {
    const recent5 = getRecordsByPeriod(zodiacData, 5);
    const previous5 = zodiacData.slice(5, 10);
    const recent10 = getRecordsByPeriod(zodiacData, 10);

    const recentCount = recent5.filter(r => r[zodiac]).length;
    const previousCount = previous5.filter(r => r[zodiac]).length;

    const counts10: number[] = [];
    for (let i = 0; i < 10; i += 2) {
        const group = recent10.slice(i, i + 2);
        if (group.length > 0) {
            counts10.push(group.filter(r => r[zodiac]).length);
        }
    }

    const mean = counts10.reduce((a, b) => a + b, 0) / counts10.length;
    const stdDev = counts10.length > 1 ? Math.sqrt(counts10.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / (counts10.length -1)) : 1;
    
    const heatColdIndex = stdDev > 0 ? (recentCount - previousCount) / stdDev : 0;
    
    let warning: string | null = null;
    if (heatColdIndex < -2) warning = "热门转冷";
    else if (heatColdIndex > 2) warning = "冷门转热";

    return { heatColdIndex, warning };
};

const isColdZodiac = (zodiac: ZodiacName, dateRecords: LotteryRecord[]): boolean => {
    const period10 = dateRecords.slice(0, 10);
    const count10 = period10.filter(r => r[zodiac]).length;
    return count10 <= 3;
};

export const calculateEnergyIndex = (zodiacData: LotteryRecord[], zodiac: ZodiacName): EnergyIndex => {
    const omissionData = calculateOmissionAnalysis(zodiacData, zodiac);
    
    let coldDuration = 0;
    for(let i=0; i < zodiacData.length; i++) {
        const historicalSlice = zodiacData.slice(i);
        if (isColdZodiac(zodiac, historicalSlice)) {
            coldDuration++;
        } else {
            break;
        }
    }

    const recent5 = getRecordsByPeriod(zodiacData, 5);
    const previous5 = zodiacData.slice(5, 10);
    
    const recentFreq = recent5.filter(r => r[zodiac]).length / (recent5.length || 1);
    const previousFreq = previous5.filter(r => r[zodiac]).length / (previous5.length || 1);
    const freqChangeRate = previousFreq > 0 ? (recentFreq - previousFreq) / previousFreq : (recentFreq > 0 ? 999 : 0);

    const energyValue = (omissionData.currentOmission ** 2) * coldDuration * (1 + Math.abs(freqChangeRate));

    return { energyValue, coldDuration, freqChangeRate };
};

const isStartupPhase = (heatData: HeatAnalysis, zodiacData: LotteryRecord[], zodiac: ZodiacName): boolean => {
    const recent2 = getRecordsByPeriod(zodiacData, 2);
    if(recent2.length < 2) return false;
    const consecutiveAppearance = recent2.every(r => r[zodiac]);
    const heatAcceleration = heatData.acceleration > 1;
    return consecutiveAppearance && heatAcceleration;
};

const isMainRisePhase = (heatData: HeatAnalysis): boolean => {
    return heatData.count10 >= 4 && heatData.acceleration >= 0.9;
};

const isDeclinePhase = (heatData: HeatAnalysis): boolean => {
    return heatData.count10 >= 4 && heatData.acceleration < 0.9;
};

export const analyzeTrendLifecycle = (zodiacData: LotteryRecord[], zodiac: ZodiacName): TrendLifecycle => {
    const heatData = calculateMultiPeriodHeat(zodiacData, zodiac);
    let currentPhase: TrendLifecycle['currentPhase'] = '冷却期';
    if (isStartupPhase(heatData, zodiacData, zodiac)) {
        currentPhase = '启动期';
    } else if (isMainRisePhase(heatData)) {
        currentPhase = '主升期';
    } else if (isDeclinePhase(heatData)) {
        currentPhase = '衰退期';
    }

    let nextPhase: TrendLifecycle['nextPhase'] = currentPhase;
    if (currentPhase === '启动期' && heatData.acceleration > 1.2) nextPhase = '主升期';
    else if (currentPhase === '主升期' && heatData.acceleration < 0.8) nextPhase = '衰退期';
    else if (currentPhase === '衰退期' && heatData.count10 < 4) nextPhase = '冷却期';
    else if (currentPhase === '冷却期' && isStartupPhase(heatData, zodiacData, zodiac)) nextPhase = '启动期';

    return { currentPhase, nextPhase };
};

// --- Decision Making ---

interface CandidatePool {
    strongHot: ZodiacName[];
    startingCold: ZodiacName[];
    goldenPartners: ZodiacName[];
}

export const generateCandidatePool = (
    lotteryData: LotteryRecord[], 
    heatAnalyses: Record<ZodiacName, HeatAnalysis>, 
    omissionAnalyses: Record<ZodiacName, OmissionAnalysis>,
    correlationPairs: CorrelationPair[]
): CandidatePool => {
    const pool: CandidatePool = { strongHot: [], startingCold: [], goldenPartners: [] };
    
    // Strong Hot
    const sortedByHeat = ZODIAC_NAMES.sort((a,b) => (heatAnalyses[b].count10 + heatAnalyses[b].acceleration) - (heatAnalyses[a].count10 + heatAnalyses[a].acceleration));
    for (const zodiac of sortedByHeat) {
        const heat = heatAnalyses[zodiac];
        if (heat.count10 >= 4 && heat.acceleration > 1) { // Adjusted from 6 to 4 for 7 zodiacs per draw
            pool.strongHot.push(zodiac);
        }
    }

    // Starting Cold
    for (const zodiac of ZODIAC_NAMES) {
        const omission = omissionAnalyses[zodiac];
        if (omission.pressure === '极高' || omission.pressure === '高') {
            pool.startingCold.push(zodiac);
        }
    }

    // Golden Partners
    const currentHotZodiacs = ZODIAC_NAMES.filter(z => heatAnalyses[z].count5 >= 2);
    const highCorrPairs = correlationPairs.filter(p => p.correlation > 0.3); // Adjusted threshold
    const partners: Set<ZodiacName> = new Set();
    for (const zodiac of currentHotZodiacs) {
        for (const { pair } of highCorrPairs) {
            if (pair.includes(zodiac)) {
                const partner = pair[0] === zodiac ? pair[1] : pair[0];
                partners.add(partner);
            }
        }
    }
    pool.goldenPartners = Array.from(partners);

    return pool;
};