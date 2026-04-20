export default function SessionSelector({ sessions, selected, onSelect }) {
  return (
    <div className="session-selector">
      <label className="ctrl-label">RACE SESSION</label>
      <select
        value={selected ?? ''}
        onChange={(e) => onSelect(Number(e.target.value))}
        className="session-select"
      >
        <option value="" disabled>Select race…</option>
        {sessions.map((s) => (
          <option key={s.session_key} value={s.session_key}>
            {s.country_name} — {s.year} ({s.circuit_short_name})
          </option>
        ))}
      </select>
    </div>
  );
}
