// Aggregate focus sessions into per-day totals and streaks.
export function byDay(sessions) {
  const m = new Map();
  for (const s of sessions) m.set(s.day, (m.get(s.day) || 0) + s.minutes);
  return [...m.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([day, minutes]) => ({ day, minutes }));
}
const addDay = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
export function streak(days, today, goal = 25) {
  const ok = new Set(days.filter(d => d.minutes >= goal).map(d => d.day));
  let n = 0, d = ok.has(today) ? today : addDay(today, -1);
  while (ok.has(d)) { n++; d = addDay(d, -1); }
  return n;
}
export function lastN(days, today, n) {
  const m = new Map(days.map(d => [d.day, d.minutes]));
  return Array.from({ length: n }, (_, i) => { const day = addDay(today, i - n + 1); return { day, minutes: m.get(day) || 0 }; });
}
export function totalHours(sessions) { return +(sessions.reduce((a, s) => a + s.minutes, 0) / 60).toFixed(1); }
export { addDay };
