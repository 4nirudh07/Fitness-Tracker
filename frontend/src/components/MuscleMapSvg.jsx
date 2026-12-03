const ZONES = [
  { id: 'Shoulders', label: 'Shoulders', cx: 52, cy: 52, w: 66, h: 16 },
  { id: 'Chest', label: 'Chest', cx: 63, cy: 69, w: 44, h: 20 },
  { id: 'Arms', label: 'Arms', cx: 40, cy: 76, w: 15, h: 42 },
  { id: 'Core', label: 'Core', cx: 68, cy: 93, w: 34, h: 32 },
  { id: 'Legs', label: 'Legs', cx: 64, cy: 135, w: 42, h: 58 },
  { id: 'Back', label: 'Back', cx: 162, cy: 62, w: 50, h: 46 },
];

/**
 * Interactive dual-view SVG athletic muscle selector for Exercise Library.
 */
function MuscleMapSvg({ selected = 'All', counts = {}, onSelect }) {
  const isActive = (group) => selected === group;

  return (
    <div className="muscle-atlas">
      <div className="muscle-atlas-header">
        <span className="atlas-tag">ANATOMICAL FILTER</span>
        <button
          type="button"
          className={`atlas-reset ${selected === 'All' ? 'active' : ''}`}
          onClick={() => onSelect('All')}
        >
          All ({counts.All || 0})
        </button>
      </div>

      <svg
        viewBox="0 0 250 212"
        className="muscle-atlas-svg"
        role="img"
        aria-label="Interactive muscle group selector"
      >
        {/* Front Silhouette Base */}
        <g className="atlas-body-base">
          <circle cx="85" cy="26" r="13" />
          <path d="M55 48 C55 41 115 41 115 48 L128 96 L116 99 L109 68 L106 118 L112 194 L93 194 L87 136 L83 136 L77 194 L58 194 L64 118 L61 68 L54 99 L42 96 Z" />
        </g>

        {/* Back Silhouette Base */}
        <g className="atlas-body-base">
          <circle cx="187" cy="26" r="13" />
          <path d="M157 48 C157 41 217 41 217 48 L229 96 L217 99 L211 68 L208 118 L214 194 L195 194 L189 136 L185 136 L179 194 L160 194 L166 118 L163 68 L157 99 L145 96 Z" />
        </g>

        {/* Interactive Clickable Muscle Zones */}
        {/* Shoulders */}
        <g
          className={`atlas-zone ${isActive('Shoulders') ? 'is-active' : ''}`}
          onClick={() => onSelect('Shoulders')}
        >
          <rect x="50" y="45" width="70" height="15" rx="7" />
          <title>Shoulders ({counts.Shoulders || 0})</title>
        </g>

        {/* Chest */}
        <g
          className={`atlas-zone ${isActive('Chest') ? 'is-active' : ''}`}
          onClick={() => onSelect('Chest')}
        >
          <rect x="65" y="61" width="40" height="20" rx="6" />
          <title>Chest ({counts.Chest || 0})</title>
        </g>

        {/* Arms (left & right front) */}
        <g
          className={`atlas-zone ${isActive('Arms') ? 'is-active' : ''}`}
          onClick={() => onSelect('Arms')}
        >
          <rect x="44" y="62" width="14" height="36" rx="6" />
          <rect x="112" y="62" width="14" height="36" rx="6" />
          <title>Arms ({counts.Arms || 0})</title>
        </g>

        {/* Core */}
        <g
          className={`atlas-zone ${isActive('Core') ? 'is-active' : ''}`}
          onClick={() => onSelect('Core')}
        >
          <rect x="69" y="84" width="32" height="32" rx="6" />
          <title>Core ({counts.Core || 0})</title>
        </g>

        {/* Legs (front + back) */}
        <g
          className={`atlas-zone ${isActive('Legs') ? 'is-active' : ''}`}
          onClick={() => onSelect('Legs')}
        >
          <rect x="62" y="120" width="18" height="68" rx="7" />
          <rect x="90" y="120" width="18" height="68" rx="7" />
          <rect x="164" y="120" width="18" height="68" rx="7" />
          <rect x="192" y="120" width="18" height="68" rx="7" />
          <title>Legs ({counts.Legs || 0})</title>
        </g>

        {/* Back */}
        <g
          className={`atlas-zone ${isActive('Back') ? 'is-active' : ''}`}
          onClick={() => onSelect('Back')}
        >
          <path d="M163 48 L211 48 L206 105 L168 105 Z" />
          <title>Back ({counts.Back || 0})</title>
        </g>

        <text x="85" y="208" textAnchor="middle" className="atlas-caption">
          FRONT
        </text>
        <text x="187" y="208" textAnchor="middle" className="atlas-caption">
          BACK
        </text>
      </svg>

      <div className="atlas-quick-tags">
        {ZONES.map((z) => (
          <button
            key={z.id}
            type="button"
            className={`atlas-chip ${isActive(z.id) ? 'is-active' : ''}`}
            onClick={() => onSelect(z.id)}
          >
            {z.label} <span>{counts[z.id] || 0}</span>
          </button>
        ))}
        {['Cardio', 'Full Body'].map((extra) => (
          <button
            key={extra}
            type="button"
            className={`atlas-chip ${isActive(extra) ? 'is-active' : ''}`}
            onClick={() => onSelect(extra)}
          >
            {extra} <span>{counts[extra] || 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default MuscleMapSvg;
