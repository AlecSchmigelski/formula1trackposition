const BASE = 'https://api.openf1.org/v1';

async function get(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, v);
  });
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`OpenF1 ${res.status}: ${path}`);
  return res.json();
}

export const api = {
  sessions: (params) => get('/sessions', params),
  drivers: (sessionKey) => get('/drivers', { session_key: sessionKey }),
  laps: (sessionKey, driverNumber) =>
    get('/laps', { session_key: sessionKey, driver_number: driverNumber }),
  position: (sessionKey, driverNumber) =>
    get('/position', { session_key: sessionKey, driver_number: driverNumber }),
  carData: (sessionKey, driverNumber) =>
    get('/car_data', { session_key: sessionKey, driver_number: driverNumber }),
};
