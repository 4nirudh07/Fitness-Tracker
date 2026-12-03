/**
 * Crisp SVG circular progress ring used for goal completion, rest timers, and readiness.
 */
function ProgressRing({
  percent = 0,
  size = 84,
  strokeWidth = 7,
  trackColor = '#f4f4f5',
  progressColor = '#09090b',
  label,
  sublabel,
  dark = false,
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="ring-wrap"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="ring-svg" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="ring-arc"
        />
      </svg>
      <div className={`ring-center ${dark ? 'ring-center--dark' : ''}`}>
        <span className="ring-label">{label ?? `${clamped}%`}</span>
        {sublabel && <span className="ring-sublabel">{sublabel}</span>}
      </div>
    </div>
  );
}

export default ProgressRing;
