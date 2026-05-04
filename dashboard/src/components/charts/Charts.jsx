import { useMemo, useState } from 'react';

// Small, dependency-free SVG charts tuned to the dashboard palette.

export const AreaChart = ({ data = [], height = 140, color = '#16a34a', accent = '#f08700', formatX, formatTooltip }) => {
  const [hover, setHover] = useState(null);
  const padding = { top: 16, right: 8, bottom: 22, left: 8 };
  const width = 600; // viewBox width — scales via preserveAspectRatio
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const max = Math.max(1, ...data.map(d => d.value));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

  const points = data.map((d, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + innerH - (d.value / max) * innerH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} Z`
    : '';

  const gridLines = 3;
  const grid = Array.from({ length: gridLines + 1 }, (_, i) => padding.top + (innerH / gridLines) * i);

  const labelEvery = Math.max(1, Math.floor(data.length / 6));

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none"
           onMouseLeave={() => setHover(null)} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {grid.map((y, i) => (
          <line key={i} x1={padding.left} x2={width - padding.right} y1={y} y2={y}
                stroke="#eef0f0" strokeDasharray="3 4" />
        ))}

        {areaPath && <path d={areaPath} fill="url(#areaFill)" />}
        {linePath && <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}

        {points.map((p, i) => (
          (i % labelEvery === 0 || i === points.length - 1) && (
            <text key={`x-${i}`} x={p.x} y={height - 6} fontSize="10" textAnchor="middle" fill="#9a9a9a">
              {formatX ? formatX(p) : p.label}
            </text>
          )
        ))}

        {points.map((p, i) => (
          <g key={`hot-${i}`}>
            <rect x={p.x - stepX / 2} y={padding.top} width={Math.max(stepX, 8)} height={innerH}
                  fill="transparent" onMouseEnter={() => setHover(i)} />
            {hover === i && (
              <>
                <line x1={p.x} x2={p.x} y1={padding.top} y2={padding.top + innerH}
                      stroke={accent} strokeDasharray="2 3" />
                <circle cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke={accent} strokeWidth="2" />
              </>
            )}
          </g>
        ))}
      </svg>

      {hover !== null && points[hover] && (
        <div style={{
          position: 'absolute',
          left: `${(points[hover].x / width) * 100}%`,
          top: 0, transform: 'translate(-50%, -100%)',
          background: '#0f172a', color: '#fff', padding: '6px 10px',
          borderRadius: 6, fontSize: '0.75rem', fontWeight: 600,
          whiteSpace: 'nowrap', pointerEvents: 'none',
          boxShadow: '0 6px 16px rgba(15,23,42,0.18)',
        }}>
          {formatTooltip ? formatTooltip(points[hover]) : `${points[hover].label}: ${points[hover].value}`}
        </div>
      )}
    </div>
  );
};

export const Donut = ({ segments = [], size = 160, thickness = 22, centerLabel, centerValue }) => {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = size / 2 - thickness / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#eef0f0" strokeWidth={thickness} />
          {segments.map((s, i) => {
            const length = (s.value / total) * circumference;
            const dasharray = `${length} ${circumference - length}`;
            const dashoffset = -offset;
            offset += length;
            return (
              <circle key={i} cx={cx} cy={cy} r={radius} fill="none"
                      stroke={s.color} strokeWidth={thickness}
                      strokeDasharray={dasharray} strokeDashoffset={dashoffset}
                      strokeLinecap="butt">
                <title>{`${s.label}: ${s.value}`}</title>
              </circle>
            );
          })}
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        }}>
          <span style={{ fontSize: '1.6rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>{centerValue ?? total}</span>
          {centerLabel && <span style={{ fontSize: '0.72rem', color: '#9a9a9a', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>{centerLabel}</span>}
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 140, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {segments.map((s, i) => {
          const pct = total ? Math.round((s.value / total) * 100) : 0;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem' }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
              <span style={{ color: '#433f3f', flex: 1 }}>{s.label}</span>
              <span style={{ color: '#6f6f6f', fontWeight: 600 }}>{s.value}</span>
              <span style={{ color: '#9a9a9a', fontSize: '0.78rem', minWidth: 36, textAlign: 'right' }}>{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BarRows = ({ items = [], color = '#16a34a', valueLabel = 'value' }) => {
  const max = Math.max(1, ...items.map(i => i.value));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.length === 0 && (
        <p style={{ color: '#9a9a9a', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0', margin: 0 }}>
          No data yet.
        </p>
      )}
      {items.map((it, i) => {
        const pct = (it.value / max) * 100;
        return (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
              <span style={{
                color: '#433f3f', fontWeight: 500,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                maxWidth: '70%',
              }} title={it.label}>{it.label}</span>
              <span style={{ color: '#6f6f6f', fontWeight: 600 }}>
                {it.value}{valueLabel ? ` ${valueLabel}` : ''}
              </span>
            </div>
            <div style={{ height: 8, background: '#eef0f0', borderRadius: 6, overflow: 'hidden' }}>
              <div style={{
                width: `${pct}%`, height: '100%',
                background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                borderRadius: 6, transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const KPI = ({ label, value, delta, deltaLabel, accent = '#16a34a', icon }) => {
  const positive = delta != null && delta >= 0;
  return (
    <div style={{
      background: '#fff', border: '1px solid #eef0f0', borderRadius: 12,
      padding: 18, display: 'flex', flexDirection: 'column', gap: 6,
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: accent,
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{
          fontSize: '0.72rem', fontWeight: 700, color: '#9a9a9a',
          textTransform: 'uppercase', letterSpacing: '0.6px',
        }}>{label}</span>
        {icon && <span style={{ color: accent, opacity: 0.85 }}>{icon}</span>}
      </div>
      <span style={{ fontSize: '1.55rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.1 }}>{value}</span>
      {delta != null && (
        <span style={{
          fontSize: '0.78rem', fontWeight: 600,
          color: positive ? '#16a34a' : '#dc2626',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          {positive ? '▲' : '▼'} {Math.abs(delta)}{typeof delta === 'number' && delta % 1 === 0 ? '' : ''}{deltaLabel ? ` ${deltaLabel}` : '%'}
        </span>
      )}
    </div>
  );
};

// Helper: bucket by day for the last N days from a list of items with createdAt.
export const bucketByDay = (items, days = 30, getDate = (i) => i.createdAt) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = new Map();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }
  items.forEach(it => {
    const raw = getDate(it);
    if (!raw) return;
    const key = new Date(raw).toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, buckets.get(key) + 1);
  });
  return Array.from(buckets.entries()).map(([key, value]) => {
    const d = new Date(key);
    return {
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      iso: key,
      value,
    };
  });
};
