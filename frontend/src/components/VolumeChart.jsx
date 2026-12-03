import { useState } from 'react';

/**
 * Interactive SVG area/line chart with hoverable points for workout volume or load progression.
 */
function VolumeChart({
  data = [],
  valueKey = 'volumeKg',
  unit = 'kg',
  height = 200,
  accentColor = '#09090b',
}) {
  const [hoverIndex, setHoverIndex] = useState(null);

  if (!data.length) {
    return null;
  }

  const width = 640;
  const padX = 28;
  const padTop = 24;
  const padBottom = 30;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const values = data.map((item) => Number(item[valueKey]) || 0);
  const maxVal = Math.max(...values, 1);

  const points = data.map((item, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * chartW;
    const val = Number(item[valueKey]) || 0;
    const y = padTop + chartH - (val / maxVal) * chartH;
    return { x, y, val, item };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const first = points[0];
  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${first.x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  const activePoint =
    hoverIndex !== null ? points[hoverIndex] : points[points.length - 1];

  return (
    <div className="svg-chart-wrap">
      <div className="svg-chart-tooltip">
        <span className="mono svg-chart-date">{activePoint.item.date}</span>
        <strong className="mono svg-chart-val">
          {activePoint.val.toLocaleString()} {unit}
        </strong>
        {activePoint.item.durationMinutes ? (
          <span className="svg-chart-extra">
            {activePoint.item.durationMinutes} min
          </span>
        ) : null}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="svg-chart"
        role="img"
        aria-label="Performance trend chart"
      >
        <defs>
          <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padTop + chartH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#f4f4f5"
              strokeWidth="1"
            />
          );
        })}

        {points.length > 1 && <path d={areaPath} fill="url(#chartAreaGrad)" />}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, idx) => {
          const isSelected =
            hoverIndex === idx || (hoverIndex === null && idx === points.length - 1);
          return (
            <g
              key={`${pt.item.date}-${idx}`}
              onMouseEnter={() => setHoverIndex(idx)}
              onMouseLeave={() => setHoverIndex(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 5.5 : 3.5}
                fill={isSelected ? '#c8ff00' : '#ffffff'}
                stroke={accentColor}
                strokeWidth="2.2"
              />
              {(data.length <= 8 || idx % 2 === 0 || idx === data.length - 1) && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="svg-chart-axis"
                >
                  {String(pt.item.date).slice(5)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default VolumeChart;
