import { useQuery } from '@tanstack/react-query';
import { api } from '../api/openf1';

const STALE = 5 * 60 * 1000; // 5 min — race data doesn't change

export function useSessions(year = 2024) {
  return useQuery({
    queryKey: ['sessions', year],
    queryFn: () => api.sessions({ session_type: 'Race', year }),
    staleTime: STALE,
  });
}

export function useDrivers(sessionKey) {
  return useQuery({
    queryKey: ['drivers', sessionKey],
    queryFn: () => api.drivers(sessionKey),
    enabled: !!sessionKey,
    staleTime: STALE,
  });
}

export function useLaps(sessionKey, driverNumber) {
  return useQuery({
    queryKey: ['laps', sessionKey, driverNumber],
    queryFn: () => api.laps(sessionKey, driverNumber),
    enabled: !!(sessionKey && driverNumber),
    staleTime: STALE,
  });
}

export function usePosition(sessionKey, driverNumber) {
  return useQuery({
    queryKey: ['position', sessionKey, driverNumber],
    queryFn: () => api.position(sessionKey, driverNumber),
    enabled: !!(sessionKey && driverNumber),
    staleTime: STALE,
  });
}

export function useCarData(sessionKey, driverNumber) {
  return useQuery({
    queryKey: ['carData', sessionKey, driverNumber],
    queryFn: () => api.carData(sessionKey, driverNumber),
    enabled: !!(sessionKey && driverNumber),
    staleTime: STALE,
  });
}
