import { useMemo } from 'react';
import { usePosition, useCarData } from './useOpenF1';

/**
 * Merges position + car_data for a single lap by matching timestamps.
 * Returns an array of { x, y, speed, date } sorted by time.
 */
export function useLapData(sessionKey, driverNumber, lapInfo) {
  const { data: positionData, isLoading: posLoading } = usePosition(sessionKey, driverNumber);
  const { data: carRaw, isLoading: carLoading } = useCarData(sessionKey, driverNumber);

  const merged = useMemo(() => {
    if (!positionData || !carRaw || !lapInfo) return null;

    const lapStart = new Date(lapInfo.date_start).getTime();
    const lapEnd = lapInfo.lap_duration
      ? lapStart + lapInfo.lap_duration * 1000
      : lapStart + 120_000;

    // Filter position points within this lap
    const points = positionData
      .filter((p) => {
        const t = new Date(p.date).getTime();
        return t >= lapStart && t <= lapEnd;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (points.length === 0) return null;

    // Build a time-sorted car_data lookup
    const carSorted = [...carRaw]
      .filter((c) => {
        const t = new Date(c.date).getTime();
        return t >= lapStart && t <= lapEnd;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // For each position point, find nearest car_data entry
    const maxSpeed = Math.max(...carSorted.map((c) => c.speed ?? 0), 1);

    return points.map((p) => {
      const pt = new Date(p.date).getTime();
      let best = carSorted[0];
      let bestDiff = Infinity;
      for (const c of carSorted) {
        const diff = Math.abs(new Date(c.date).getTime() - pt);
        if (diff < bestDiff) { bestDiff = diff; best = c; }
        else break; // sorted, so once diff grows we're done
      }
      return {
        x: p.x,
        y: p.y,
        speed: best?.speed ?? 0,
        maxSpeed,
        date: p.date,
        t: pt - lapStart,
      };
    });
  }, [positionData, carRaw, lapInfo]);

  return { points: merged, isLoading: posLoading || carLoading };
}
