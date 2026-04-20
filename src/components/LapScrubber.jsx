import { useEffect, useRef, useState } from 'react';

function formatLapTime(seconds) {
  if (!seconds) return '--:--.---';
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(3).padStart(6, '0');
  return `${m}:${s}`;
}

export default function LapScrubber({
  laps,
  selectedLap,
  onSelectLap,
  progress,
  onProgressChange,
  isPlaying,
  onPlayPause,
}) {
  return (
    <div className="scrubber-panel">
      {/* Lap list */}
      <div className="lap-list-wrap">
        <label className="ctrl-label">LAP</label>
        <div className="lap-list">
          {laps.map((lap) => (
            <button
              key={lap.lap_number}
              className={`lap-btn ${lap.lap_number === selectedLap ? 'active' : ''} ${lap.is_personal_best ? 'pb' : ''}`}
              onClick={() => onSelectLap(lap.lap_number)}
            >
              <span className="lap-num">L{lap.lap_number}</span>
              <span className="lap-time">{formatLapTime(lap.lap_duration)}</span>
              {lap.is_personal_best && <span className="pb-tag">PB</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Playback controls */}
      <div className="playback">
        <button className="play-btn" onClick={onPlayPause}>
          {isPlaying ? '⏸' : '▶'}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={progress}
          onChange={(e) => onProgressChange(parseFloat(e.target.value))}
          className="progress-range"
        />
        <span className="progress-pct">{Math.round(progress * 100)}%</span>
      </div>
    </div>
  );
}
