export default function DriverSelector({ drivers, selected, onSelect }) {
  return (
    <div className="driver-selector">
      <label className="ctrl-label">DRIVER</label>
      <div className="driver-grid">
        {drivers.map((d) => {
          const color = d.team_colour ? `#${d.team_colour}` : '#666';
          const isActive = d.driver_number === selected;
          return (
            <button
              key={d.driver_number}
              className={`driver-btn ${isActive ? 'active' : ''}`}
              style={{ '--team-color': color }}
              onClick={() => onSelect(d.driver_number)}
              title={d.full_name}
            >
              <span className="team-dot" />
              <span className="acronym">{d.name_acronym}</span>
              <span className="num">#{d.driver_number}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
