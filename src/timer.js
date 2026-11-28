// Pomodoro cycle engine. Pure functions over an immutable state, so it is easy to test.
export const DEFAULTS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60, every: 4 };

export function create(opts = {}) {
  const cfg = { ...DEFAULTS, ...opts };
  return { cfg, phase: 'focus', left: cfg.focus, running: false, done: 0, log: [] };
}
export const length = (s, phase = s.phase) => (phase === 'focus' ? s.cfg.focus : phase === 'short' ? s.cfg.short : s.cfg.long);

export function nextPhase(s) {
  if (s.phase !== 'focus') return 'focus';
  return (s.done + 1) % s.cfg.every === 0 ? 'long' : 'short';
}
export function start(s) { return { ...s, running: true }; }
export function pause(s) { return { ...s, running: false }; }
export function reset(s) { return { ...s, left: length(s), running: false }; }
export function skip(s) { return enter(s, nextPhase(s), s.phase === 'focus' ? s.done : s.done, false); }

function enter(s, phase, done, completed) {
  const log = completed && s.phase === 'focus' ? [...s.log, { at: s.cfg.focus, minutes: s.cfg.focus / 60 }] : s.log;
  return { ...s, phase, done, left: length(s, phase), log };
}

// Advance by dt seconds. Crossing zero moves to the next phase and carries the remainder.
export function tick(s, dt) {
  if (!s.running || dt <= 0) return s;
  let st = s, rest = dt;
  while (rest > 0) {
    if (rest < st.left) return { ...st, left: st.left - rest };
    rest -= st.left;
    const done = st.phase === 'focus' ? st.done + 1 : st.done;
    st = enter(st, nextPhase(st), done, true);
    st = { ...st, running: true };
  }
  return st;
}
export function progress(s) { return 1 - s.left / length(s); }
export function clock(sec) {
  const m = Math.floor(sec / 60), r = Math.ceil(sec % 60);
  return m + r / 60 >= 0 ? String(r === 60 ? m + 1 : m).padStart(2, '0') + ':' + String(r === 60 ? 0 : r).padStart(2, '0') : '00:00';
}
