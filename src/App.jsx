import { useState, useEffect, useCallback, useRef } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSessions, useDrivers, useLaps } from './hooks/useOpenF1';
import { useLapData } from './hooks/useLapData';
import TrackMap from './components/TrackMap';
import DriverSelector from './components/DriverSelector';
import LapScrubber from './components/LapScrubber';
import SessionSelector from './components/SessionSelector';
import './App.css';

const qc = new QueryClient();

function Visualizer() {
  const { data: sessions, isLoading: sessLoading } = useSessions(2024);

  const [sessionKey, setSessionKey] = useState(null);
  const [driverNumber, setDriverNumber] = useState(null);
  const [selectedLapNum, setSelectedLapNum] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const LAP_DURATION_S = 90;

  const { data: drivers } = useDrivers(sessionKey);
  const { data: laps } = useLaps(sessionKey, driverNumber);

  useEffect(() => {
    if (sessions?.length && !sessionKey) {
      setSessionKey(sessions[sessions.length - 1].session_key);
    }
  }, [sessions, sessionKey]);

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

  const handleSelectLap = (num) => {
    setSelectedLapNum(num);
    setProgress(0);
    setIsPlaying(false);
  };

  const handleSelectDriver = (num) => {
    setDriverNumber(num);
    setSelectedLapNum(null);
    setProgress(0);
    setIsPlaying(false);
  };

  const handleSelectSession = (key) => {
    setSessionKey(key);
    setDriverNumber(null);
    setSelectedLapNum(null);
    setProgress(0);
    setIsPlaying(false);
  };

  const animate = useCallback((ts) => {
    if (lastTimeRef.current === null) lastTimeRef.current = ts;
    const delta = (ts - lastTimeRef.current) / 1000;
    lastTimeRef.current = ts;

    setProgress((prev) => {
      const next = prev + delta / LAP_DURATION_S;
      if (next >= 1) {
        setIsPlaying(false);
        return 1;
      }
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
  const { points, isLoading: dataLoading } = useLapData(sessionKey, driverNumber, lapInfo);

  const loading = sessLoading || dataLoading;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <span className="f1-logo">F1</span>
          <span className="header-title">LAP VISUALIZER</span>
        </div>
        {sessions && (
          <SessionSelector
            sessions={sessions}
            selected={sessionKey}
            onSelect={handleSelectSession}
          />
        )}
      </header>

      <main className="app-main">
        <aside className="sidebar">
          {drivers && (
            <DriverSelector
              drivers={drivers}
              selected={driverNumber}
              onSelect={handleSelectDriver}
            />
          )}

          {laps && selectedLapNum && (
            <LapScrubber
              laps={laps}
              selectedLap={selectedLapNum}
              onSelectLap={handleSelectLap}
              progress={progress}
              onProgressChange={(v) => { setProgress(v); setIsPlaying(false); }}
              isPlaying={isPlaying}
              onPlayPause={() => {
                if (progress >= 1) setProgress(0);
                setIsPlaying((p) => !p);
              }}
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
            <TrackMap
              points={points}
              animProgress={progress}
              lapInfo={lapInfo}
            />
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
