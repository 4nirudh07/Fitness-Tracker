const RADAR_AXES = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];

/**
 * Pure-SVG 6-axis radar chart visualizing muscle group training balance.
 */
function MuscleRadarChart({ distribution = [] }) {
  const countMap = new Map(
    distribution.map((item) => [item.muscleGroup, item.count]),
  );
  const values = RADAR_AXES.map((axis) => countMap.get(axis) || 0);
  const maxCount = Math.max(...values, 1);

  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 82;

  const pointAt = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / RADAR_AXES.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPoints = values.map((val, idx) =>
    pointAt(idx, Math.max(0.12, val / maxCount)),
  );
  const polygonPoints = dataPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="radar-svg"
      role="img"
      aria-label="Muscle group balance radar chart"
    >
      {[0.33, 0.66, 1].map((ring) => {
        const ringPts = RADAR_AXES.map((_, idx) => pointAt(idx, ring))
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        return (
          <polygon
            key={ring}
            points={ringPts}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
        );
      })}

      {RADAR_AXES.map((axis, idx) => {
        const edge = pointAt(idx, 1);
        const labelPt = pointAt(idx, 1.24);
        return (
          <g key={axis}>
            <line
              x1={cx}
              y1={cy}
              x2={edge.x}
              y2={edge.y}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="radar-label"
            >
              {axis}
            </text>
          </g>
        );
      })}

      <polygon
        points={polygonPoints}
        fill="rgba(200, 255, 0, 0.22)"
        stroke="#c8ff00"
        strokeWidth="2.2"
      />

      {dataPoints.map((pt, idx) => (
        <circle
          key={RADAR_AXES[idx]}
          cx={pt.x}
          cy={pt.y}
          r="3.8"
          fill="#c8ff00"
          stroke="#09090b"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

export default MuscleRadarChart;
