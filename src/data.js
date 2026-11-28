// Sample focus history for the last two weeks (minutes per session, one entry per session).
import { addDay } from './stats.js';
export const TODAY = '2026-11-28';
const plan = [4, 3, 0, 5, 4, 2, 0, 3, 4, 5, 3, 4, 2, 0];
export const sessions = plan.flatMap((n, i) => Array.from({ length: n }, () => ({ day: addDay(TODAY, i - 13), minutes: 25 })));
