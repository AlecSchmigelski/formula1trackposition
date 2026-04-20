import { useMemo } from 'react';

const PADDING = 40;

function speedColor(speed, maxSpeed, isPersonalBest) {
  if (isPersonalBest) return '#a855f7'; // purple
  const ratio = speed / maxSpeed;
  if (ratio >= 0.75) return '#22c55e';  // green — fast
  if (ratio >= 0.4) return '#eab308';   // yellow — medium
  return '#ef4444';                      // red — slow
}

function buildPath(points) {
  if (!points || points.length < 2) return '';
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.cx},${p.cy}`).join(' ');
}

export default function TrackMap({ points, animProgress, lapInfo }) {
  const { projected, viewBox } = useMemo(() => {
    if (!points || points.length === 0) return { projected: [], viewBox: '0 0 800 600' };

    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;

    const W = 800, H = 600;
    const scale = Math.min((W - PADDING * 2) / rangeX, (H - PADDING * 2) / rangeY);

    const projected = points.map((p) => ({
      ...p,
      cx: PADDING + (p.x - minX) * scale,
      cy: H - PADDING - (p.y - minY) * scale,
    }));

    return { projected, viewBox: `0 0 ${W} ${H}` };
  }, [points]);

  // Segment the track into colored polyline segments
  const segments = useMemo(() => {
    if (projected.length < 2) return [];
    const segs = [];
    for (let i = 0; i < projected.length - 1; i++) {
      const p = projected[i];
      segs.push({
        x1: p.cx, y1: p.cy,
        x2: projected[i + 1].cx, y2: projected[i + 1].cy,
        color: speedColor(p.speed, p.maxSpeed, false),
      });
    }
    return segs;
  }, [projected]);

  // Animated dot position
  const dotPos = useMemo(() => {
    if (projected.length === 0) return null;
    const idx = Math.min(
      Math.floor(animProgress * (projected.length - 1)),
      projected.length - 1
    );
    const p = projected[idx];
    const color = speedColor(p.speed, p.maxSpeed, lapInfo?.is_personal_best);
    return { cx: p.cx, cy: p.cy, color, speed: p.speed };
  }, [projected, animProgress, lapInfo]);

  if (!points || points.length === 0) {
    return (
      <div className="track-placeholder">
        <p>No track data</p>
      </div>
    );
  }

  return (
    <div className="track-wrap">
      <svg viewBox={viewBox} className="track-svg">
        {/* Track outline (slightly thicker, dark) */}
        <polyline
          points={projected.map((p) => `${p.cx},${p.cy}`).join(' ')}
          fill="none"
          stroke="#333"
          strokeWidth={10}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Speed-colored segments */}
        {segments.map((s, i) => (
          <line
            key={i}
            x1={s.x1} y1={s.y1}
            x2={s.x2} y2={s.y2}
            stroke={s.color}
            strokeWidth={5}
            strokeLinecap="round"
          />
        ))}

        {/* Animated dot */}
        {dotPos && (
          <>
            <circle cx={dotPos.cx} cy={dotPos.cy} r={12} fill={dotPos.color} opacity={0.3} />
            <circle cx={dotPos.cx} cy={dotPos.cy} r={7} fill={dotPos.color} stroke="#fff" strokeWidth={2} />
          </>
        )}
      </svg>

      {/* Speed readout */}
      {dotPos && (
        <div className="speed-badge">
          {Math.round(dotPos.speed)} <span>km/h</span>
        </div>
      )}

      {/* Legend */}
      <div className="legend">
        <span style={{ color: '#22c55e' }}>● Fast</span>
        <span style={{ color: '#eab308' }}>● Medium</span>
        <span style={{ color: '#ef4444' }}>● Slow</span>
        <span style={{ color: '#a855f7' }}>● PB sector</span>
      </div>
    </div>
  );
}
