import { create, start, pause, reset, skip, tick, progress, clock, length } from './src/timer.js';
import { byDay, streak, lastN, totalHours } from './src/stats.js';
import { sessions, TODAY } from './src/data.js';

const $ = (id) => document.getElementById(id), root = document.documentElement, C = 2 * Math.PI * 140;
let s = create(), last = 0, hist = [...sessions];
const names = { focus: 'Focus', short: 'Short break', long: 'Long break' };

function stats() {
  const days = byDay(hist), w = lastN(days, TODAY, 14), max = Math.max(50, ...w.map((d) => d.minutes));
  $('sStreak').textContent = streak(days, TODAY); $('sHours').textContent = totalHours(hist);
  $('sToday').textContent = w[13].minutes / 25;
  $('week').innerHTML = w.map((d, i) => `<div class="${i === 13 ? 'today' : ''}" title="${d.day}: ${d.minutes} min"><i class="${d.minutes ? '' : 'z'}" style="height:${Math.max(4, (d.minutes / max) * 100)}%"></i><span>${d.day.slice(8)}</span></div>`).join('');
}
function view() {
  root.dataset.phase = s.phase;
  $('arc').style.strokeDashoffset = C * (1 - progress(s));
  $('clock').textContent = clock(s.left);
  $('label').textContent = s.running ? (s.phase === 'focus' ? 'Stay with one thing' : 'Step away from the screen') : s.left === length(s) ? 'Ready to ' + (s.phase === 'focus' ? 'focus' : 'rest') : 'Paused';
  $('go').textContent = s.running ? 'Pause' : s.left === length(s) ? 'Start' : 'Resume';
  document.querySelectorAll('#phases button').forEach((b) => b.classList.toggle('on', b.dataset.p === s.phase));
  $('dots').innerHTML = Array.from({ length: s.cfg.every }, (_, i) => `<i class="${i < s.done % s.cfg.every || (s.done && s.done % s.cfg.every === 0 && s.phase === 'long') ? 'on' : ''}"></i>`).join('');
  document.title = (s.running ? clock(s.left) + ' · ' : '') + 'Focusloop';
}
function frame(t) {
  if (s.running) { const dt = (t - last) / 1000; if (dt >= 1) { last = t; const before = s.log.length; s = tick(s, Math.floor(dt)); if (s.log.length > before) { hist.push({ day: TODAY, minutes: 25 }); stats(); } view(); } }
}
setInterval(() => frame(performance.now()), 250);
$('go').onclick = () => { s = s.running ? pause(s) : start(s); last = performance.now(); view(); };
$('reset').onclick = () => { s = reset(s); view(); };
$('skip').onclick = () => { s = skip(s); view(); };
document.querySelectorAll('#phases button').forEach((b) => (b.onclick = () => { s = { ...s, phase: b.dataset.p, left: length(s, b.dataset.p), running: false }; view(); }));
$('theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; };
window.__set = (p, left, done = 0, run = false) => { s = { ...s, phase: p, left, done, running: run }; view(); };
stats(); view(); window.__ready = true;
