import { useState, useEffect, useCallback, useRef } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSessions, useDrivers, useLaps } from './hooks/useOpenF1';
import { useLapData } from './hooks/useLapData';
import TrackMap from './components/TrackMap';
import DriverSelector from './components/DriverSelector';
import LapScrubber from './components/LapScrubber';
import SessionSelector from './components/SessionSelector';
import { DEMO_POINTS, DEMO_LAPS, DEMO_DRIVERS, DEMO_SESSIONS } from './api/demoData';
import './App.css';

const qc = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

const LAP_DURATION_S = 90;

function Visualizer() {
  const [demoMode, setDemoMode] = useState(false);

  const { data: sessions, isLoading: sessLoading, isError: sessError } = useSessions(2024);

  const [sessionKey, setSessionKey] = useState(null);
  const [driverNumber, setDriverNumber] = useState(null);
  const [selectedLapNum, setSelectedLapNum] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);

  // Switch to demo if the API fails
  useEffect(() => {
    if (sessError) setDemoMode(true);
  }, [sessError]);

  const activeSessions = demoMode ? DEMO_SESSIONS : sessions;
  const { data: realDrivers } = useDrivers(!demoMode ? sessionKey : null);
  const { data: realLaps } = useLaps(!demoMode ? sessionKey : null, !demoMode ? driverNumber : null);

  const drivers = demoMode ? DEMO_DRIVERS : realDrivers;
  const laps = demoMode ? DEMO_LAPS : realLaps;

  useEffect(() => {
    if (activeSessions?.length && !sessionKey) {
      setSessionKey(activeSessions[activeSessions.length - 1].session_key);
    }
  }, [activeSessions, sessionKey]);

  useEffect(() => {
    if (drivers?.length && !driverNumber) {
      setDriverNumber(drivers[0].driver_number);
    }
  }, [drivers, driverNumber]);

  useEffect(() => {
    if (laps?.length && !selectedLapNum) {
      const pb = laps.find((l) => l.is_personal_best);
      setSelectedLapNum((pb ?? laps[1] ?? laps[0]).lap_number);
      setProgress(0);
      setIsPlaying(false);
    }
  }, [laps, selectedLapNum]);

  const handleSelectLap = (num) => { setSelectedLapNum(num); setProgress(0); setIsPlaying(false); };
  const handleSelectDriver = (num) => { setDriverNumber(num); setSelectedLapNum(null); setProgress(0); setIsPlaying(false); };
  const handleSelectSession = (key) => { setSessionKey(key); setDriverNumber(null); setSelectedLapNum(null); setProgress(0); setIsPlaying(false); };

  const animate = useCallback((ts) => {
    if (lastTimeRef.current === null) lastTimeRef.current = ts;
    const delta = (ts - lastTimeRef.current) / 1000;
    lastTimeRef.current = ts;
    setProgress((prev) => {
      const next = prev + delta / LAP_DURATION_S;
      if (next >= 1) { setIsPlaying(false); return 1; }
      return next;
    });
    rafRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(animate);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, animate]);

  const lapInfo = laps?.find((l) => l.lap_number === selectedLapNum);
  const { points: realPoints, isLoading: dataLoading } = useLapData(
    !demoMode ? sessionKey : null,
    !demoMode ? driverNumber : null,
    !demoMode ? lapInfo : null
  );
  const points = demoMode ? DEMO_POINTS : realPoints;

  const loading = !demoMode && (sessLoading || dataLoading);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <span className="f1-logo">F1</span>
          <span className="header-title">LAP VISUALIZER</span>
        </div>
        {activeSessions && (
          <SessionSelector sessions={activeSessions} selected={sessionKey} onSelect={handleSelectSession} />
        )}
        <button
          className={`demo-toggle ${demoMode ? 'active' : ''}`}
          onClick={() => {
            setDemoMode((d) => !d);
            setDriverNumber(null);
            setSelectedLapNum(null);
            setSessionKey(null);
            setProgress(0);
            setIsPlaying(false);
          }}
          title={demoMode ? 'Switch to live OpenF1 data' : 'Switch to demo mode (no API needed)'}
        >
          {demoMode ? 'DEMO' : 'LIVE'}
        </button>
      </header>

      <main className="app-main">
        <aside className="sidebar">
          {drivers && (
            <DriverSelector drivers={drivers} selected={driverNumber} onSelect={handleSelectDriver} />
          )}
          {laps && selectedLapNum && (
            <LapScrubber
              laps={laps}
              selectedLap={selectedLapNum}
              onSelectLap={handleSelectLap}
              progress={progress}
              onProgressChange={(v) => { setProgress(v); setIsPlaying(false); }}
              isPlaying={isPlaying}
              onPlayPause={() => { if (progress >= 1) setProgress(0); setIsPlaying((p) => !p); }}
            />
          )}
        </aside>

        <section className="track-section">
          {loading && (
            <div className="loading-overlay">
              <div className="spinner" />
              <p>Loading telemetry…</p>
            </div>
          )}
          {!loading && (
            <TrackMap points={points} animProgress={progress} lapInfo={lapInfo} />
          )}
          {demoMode && (
            <div className="demo-banner">
              DEMO MODE — switch to LIVE for real OpenF1 telemetry
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <Visualizer />
    </QueryClientProvider>
  );
}
