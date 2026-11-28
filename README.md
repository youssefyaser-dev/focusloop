# Focusloop

A pomodoro timer. The cycle engine is a set of pure functions (start, pause, tick, skip, reset) so a long tick that crosses several phases carries its remainder correctly. Session history feeds a streak counter and a two-week chart.

The history is a sample: two weeks of invented focus sessions.

## Run

```
npm test
npm start   # http://localhost:8823
```

## Layout

- `src/timer.js` cycle engine
- `src/stats.js` per-day totals, streaks, last N days
- `src/data.js` sample history
- `app.js` interface
- `tests/` node:test suite

![light](docs/screenshots/timer.png)
![dark](docs/screenshots/break-dark.png)
