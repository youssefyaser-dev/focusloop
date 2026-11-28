import test from 'node:test';
import assert from 'node:assert/strict';
import { create, start, pause, reset, skip, tick, nextPhase, progress, clock, length } from '../src/timer.js';
import { byDay, streak, lastN, totalHours } from '../src/stats.js';
import { sessions, TODAY } from '../src/data.js';

const small = { focus: 10, short: 2, long: 4, every: 2 };

test('starts in focus, paused, with a full clock', () => {
  const s = create(small);
  assert.equal(s.phase, 'focus'); assert.equal(s.running, false); assert.equal(s.left, 10);
});
test('tick does nothing while paused', () => {
  assert.equal(tick(create(small), 5).left, 10);
  assert.equal(tick(pause(start(create(small))), 5).left, 10);
});
test('tick counts down', () => { assert.equal(tick(start(create(small)), 4).left, 6); });
test('finishing focus moves to a short break and counts the session', () => {
  const s = tick(start(create(small)), 10);
  assert.equal(s.phase, 'short'); assert.equal(s.done, 1); assert.equal(s.left, 2); assert.equal(s.log.length, 1);
});
test('every Nth focus earns a long break', () => {
  let s = start(create(small));
  s = tick(s, 10); s = tick(s, 2); s = tick(s, 10);
  assert.equal(s.phase, 'long'); assert.equal(s.done, 2); assert.equal(s.left, 4);
});
test('a large tick carries the remainder across phases', () => {
  const s = tick(start(create(small)), 13);
  assert.equal(s.phase, 'focus'); assert.equal(s.left, 9); assert.equal(s.done, 1); assert.equal(s.running, true);
  const t = tick(start(create(small)), 11);
  assert.equal(t.phase, 'short'); assert.equal(t.left, 1);
});
test('skip jumps ahead without logging a session', () => {
  const s = skip(create(small));
  assert.equal(s.phase, 'short'); assert.equal(s.log.length, 0); assert.equal(s.done, 0);
});
test('reset restores the phase length', () => {
  const s = reset(tick(start(create(small)), 6));
  assert.equal(s.left, 10); assert.equal(s.running, false);
});
test('nextPhase, length and progress', () => {
  const s = create(small);
  assert.equal(nextPhase(s), 'short'); assert.equal(length(s, 'long'), 4);
  assert.equal(progress(tick(start(s), 5)), 0.5);
});
test('clock formats mm:ss', () => { assert.equal(clock(1500), '25:00'); assert.equal(clock(61), '01:01'); assert.equal(clock(0), '00:00'); });

test('byDay sums and sorts', () => {
  const d = byDay([{ day: '2026-01-02', minutes: 25 }, { day: '2026-01-01', minutes: 25 }, { day: '2026-01-02', minutes: 25 }]);
  assert.deepEqual(d, [{ day: '2026-01-01', minutes: 25 }, { day: '2026-01-02', minutes: 50 }]);
});
test('streak counts back from today or yesterday', () => {
  const days = [{ day: '2026-11-26', minutes: 50 }, { day: '2026-11-27', minutes: 50 }];
  assert.equal(streak(days, '2026-11-28'), 2);
  assert.equal(streak(days, '2026-11-29'), 0);
  assert.equal(streak([{ day: '2026-11-27', minutes: 10 }], '2026-11-28'), 0);
});
test('lastN fills missing days with zero', () => {
  const l = lastN([{ day: '2026-11-28', minutes: 50 }], '2026-11-28', 3);
  assert.deepEqual(l.map(x => x.minutes), [0, 0, 50]);
});
test('sample history', () => {
  const d = byDay(sessions);
  assert.equal(totalHours(sessions), +(sessions.length * 25 / 60).toFixed(1));
  assert.ok(streak(d, TODAY) >= 0 && d.length === 11);
});
