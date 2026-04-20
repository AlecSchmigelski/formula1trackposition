# F1 Lap Visualizer

Visualize track position of F1 cars during a Grand Prix using real telemetry from the [OpenF1 API](https://openf1.org).

## Features

- **Circuit map** drawn from x/y position telemetry as an SVG
- **Speed coloring** — green (fast), yellow (medium), red (slow), purple (personal best)
- **Animated dot** tracks the car along the circuit for any selected lap
- **Driver selector** with team colors pulled live from the API
- **Lap scrubber** with play/pause and per-lap PB badges
- **Session selector** — all 2024 Race sessions

## Stack

- React + Vite
- @tanstack/react-query for data fetching/caching
- OpenF1 public API (no auth required)

## Running locally

```bash
npm install
npm run dev
```
