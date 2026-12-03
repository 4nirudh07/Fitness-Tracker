const PLATE_SIZES = [
  { weight: 25, height: 54, width: 11, cls: 'plate-25' },
  { weight: 20, height: 50, width: 10, cls: 'plate-20' },
  { weight: 15, height: 44, width: 9, cls: 'plate-15' },
  { weight: 10, height: 38, width: 8, cls: 'plate-10' },
  { weight: 5, height: 30, width: 7, cls: 'plate-5' },
  { weight: 2.5, height: 24, width: 6, cls: 'plate-2_5' },
  { weight: 1.25, height: 20, width: 5, cls: 'plate-1_25' },
];

const BAR_WEIGHT_KG = 20;

function computePlatesPerSide(totalKg) {
  const numeric = Number(totalKg) || 0;
  if (numeric <= BAR_WEIGHT_KG) return [];

  let remaining = Math.round(((numeric - BAR_WEIGHT_KG) / 2) * 100) / 100;
  const plates = [];

  for (const plate of PLATE_SIZES) {
    while (remaining >= plate.weight - 0.001 && plates.length < 7) {
      plates.push(plate);
      remaining = Math.round((remaining - plate.weight) * 100) / 100;
    }
  }

  return plates;
}

/**
 * Live Olympic barbell plate visualizer showing plate breakdown per side (20 kg bar).
 */
function BarbellVisualizer({ weightKg = 0 }) {
  const plates = computePlatesPerSide(weightKg);
  const numericWeight = Number(weightKg) || 0;

  return (
    <div className="barbell-card">
      <div className="barbell-head">
        <span className="hero-metric-label">Barbell Load Breakdown</span>
        <span className="mono barbell-summary">
          {numericWeight < BAR_WEIGHT_KG
            ? `${numericWeight} kg (Dumbbell / Light Bar)`
            : `20kg Bar + ${plates.map((p) => p.weight).join(' + ') || '0'} kg / side`}
        </span>
      </div>

      <div className="barbell-rig" aria-hidden="true">
        <div className="barbell-sleeve" />
        <div className="barbell-plates barbell-plates--left">
          {plates
            .slice()
            .reverse()
            .map((p, idx) => (
              <span
                key={`l-${p.weight}-${idx}`}
                className={`barbell-plate ${p.cls}`}
                style={{ height: p.height, width: p.width }}
                title={`${p.weight} kg`}
              />
            ))}
        </div>
        <div className="barbell-collar" />
        <div className="barbell-shaft">
          <span className="barbell-knurl" />
          <span className="barbell-badge mono">{numericWeight} KG</span>
          <span className="barbell-knurl" />
        </div>
        <div className="barbell-collar" />
        <div className="barbell-plates">
          {plates.map((p, idx) => (
            <span
              key={`r-${p.weight}-${idx}`}
              className={`barbell-plate ${p.cls}`}
              style={{ height: p.height, width: p.width }}
              title={`${p.weight} kg`}
            />
          ))}
        </div>
        <div className="barbell-sleeve" />
      </div>
    </div>
  );
}

export default BarbellVisualizer;
