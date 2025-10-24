
import { Zodiac, ZodiacName } from './types';

export const ZODIAC_SIGNS: Zodiac[] = [
    { name: 'rat', chinese: '鼠' },
    { name: 'ox', chinese: '牛' },
    { name: 'tiger', chinese: '虎' },
    { name: 'rabbit', chinese: '兔' },
    { name: 'dragon', chinese: '龙' },
    { name: 'snake', chinese: '蛇' },
    { name: 'horse', chinese: '马' },
    { name: 'goat', chinese: '羊' },
    { name: 'monkey', chinese: '猴' },
    { name: 'rooster', chinese: '鸡' },
    { name: 'dog', chinese: '狗' },
    { name: 'pig', chinese: '猪' },
];

export const ZODIAC_NAMES: ZodiacName[] = ZODIAC_SIGNS.map(z => z.name);
