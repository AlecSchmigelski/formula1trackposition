// Generates a synthetic circuit that looks like a real racing track.
// Used as demo/fallback when the OpenF1 API is unavailable.
function generateCircuit() {
  const points = [];
  // Parametric track: a warped oval with chicanes and a hairpin
  const steps = 300;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    // Base ellipse
    let x = Math.cos(t) * 400;
    let y = Math.sin(t) * 220;

    // Add shape features
    // Start/finish straight — flatten top
    if (t < 0.35 || t > Math.PI * 2 - 0.35) {
      y += 60;
    }
    // Hairpin at the bottom
    if (t > Math.PI - 0.4 && t < Math.PI + 0.4) {
      x *= 0.7;
      y -= 30;
    }
    // Chicane on the right
    if (t > 0.8 && t < 1.3) {
      x += Math.sin((t - 0.8) * 10) * 25;
    }
    // Slow sweeping left sector
    if (t > Math.PI * 1.2 && t < Math.PI * 1.6) {
      y += Math.sin((t - Math.PI * 1.2) * 5) * 20;
    }

    // Speed profile: fast on straights, slow on hairpin
    let speed;
    if (t < 0.3 || t > Math.PI * 2 - 0.3) {
      speed = 310 + Math.random() * 20; // main straight
    } else if (t > Math.PI - 0.35 && t < Math.PI + 0.35) {
      speed = 70 + Math.random() * 40;  // hairpin
    } else if (t > 0.75 && t < 1.35) {
      speed = 140 + Math.random() * 40; // chicane
    } else {
      speed = 200 + Math.random() * 80; // medium corners
    }

    const maxSpeed = 330;
    points.push({ x, y, speed, maxSpeed, t: i / steps });
  }
  return points;
}

export const DEMO_POINTS = generateCircuit();

export const DEMO_LAPS = Array.from({ length: 15 }, (_, i) => ({
  lap_number: i + 1,
  lap_duration: 82.5 + (Math.random() - 0.5) * 4,
  is_personal_best: i === 6,
  date_start: new Date(Date.now() - (15 - i) * 90_000).toISOString(),
}));

export const DEMO_DRIVERS = [
  { driver_number: 1, name_acronym: 'VER', full_name: 'Max Verstappen', team_colour: '0082FA', team_name: 'Red Bull Racing' },
  { driver_number: 16, name_acronym: 'LEC', full_name: 'Charles Leclerc', team_colour: 'DC0000', team_name: 'Ferrari' },
  { driver_number: 44, name_acronym: 'HAM', full_name: 'Lewis Hamilton', team_colour: '27F4D2', team_name: 'Mercedes' },
  { driver_number: 4, name_acronym: 'NOR', full_name: 'Lando Norris', team_colour: 'FF8000', team_name: 'McLaren' },
];

export const DEMO_SESSIONS = [
  { session_key: -1, country_name: 'Demo Circuit', year: 2024, circuit_short_name: 'DEMO', session_type: 'Race' },
];
