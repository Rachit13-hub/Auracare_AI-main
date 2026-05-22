// Decorative SVG elements matching the Auracare design system

export function Blob({ color = 'var(--lav-soft)', size = 200, className = '', style = {} }) {
  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      width={size} height={size}
      viewBox="0 0 200 200"
      style={{ position: 'absolute', ...style }}
      aria-hidden="true"
    >
      <path
        d="M 60 30 C 90 10, 140 10, 165 40 C 190 70, 185 130, 155 160 C 125 190, 65 185, 40 155 C 15 125, 20 70, 60 30 Z"
        fill={color}
      />
    </svg>
  );
}

export function Star({ size = 32, color = 'var(--butter)', className = '', style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} style={style} aria-hidden="true">
      <path d="M16 2 L17.5 14 L29 14 L20 21 L23 33 L16 26 L9 33 L12 21 L3 14 L14.5 14 Z" fill={color}/>
    </svg>
  );
}

export function DotGrid({ rows = 5, cols = 5, color = 'var(--peach)', size = 4, gap = 12, className = '', style = {} }) {
  const dots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dots.push(<circle key={`${r}-${c}`} cx={c * gap + size / 2} cy={r * gap + size / 2} r={size / 2} fill={color} opacity={0.6} />);
    }
  }
  return (
    <svg
      width={cols * gap} height={rows * gap}
      className={`pointer-events-none ${className}`}
      style={{ position: 'absolute', ...style }}
      aria-hidden="true"
    >
      {dots}
    </svg>
  );
}

export function Squiggle({ color = 'var(--lav)', w = 120, h = 20, className = '', style = {} }) {
  return (
    <svg width={w} height={h} viewBox="0 0 120 20" fill="none" className={className} style={style} aria-hidden="true">
      <path d="M2 14 C 16 4, 28 4, 42 14 S 70 4, 84 14 S 110 4, 118 14" stroke={color} strokeWidth="2.8" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

export function Concentric({ size = 70, color = 'var(--lav)', className = '', style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 70 70" fill="none" className={className} style={style} aria-hidden="true">
      {[28, 20, 12, 5].map((r, i) => (
        <circle key={i} cx="35" cy="35" r={r} stroke={color} strokeWidth={1.2} fill="none" opacity={1 - i * 0.2}/>
      ))}
    </svg>
  );
}

export function Sticker({ children, color = 'var(--butter)', size = 90, rotate = 0, className = '', style = {} }) {
  return (
    <div
      className={`inline-grid place-items-center rounded-full text-center font-medium leading-tight ${className}`}
      style={{
        width: size, height: size,
        background: color,
        fontFamily: "'Fraunces', Georgia, serif",
        fontStyle: 'italic',
        fontSize: 13,
        boxShadow: 'var(--shadow-sm)',
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function HandUnderline({ color = 'var(--butter)', className = '' }) {
  return (
    <svg
      className={`absolute pointer-events-none ${className}`}
      style={{ left: '-4%', bottom: '-.08em', width: '108%' }}
      viewBox="0 0 240 14" fill="none"
      aria-hidden="true"
    >
      <path d="M4 9 Q 30 2, 60 9 T 120 9 T 180 9 T 236 9" stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

export function SpinningText({ text = 'AuraCare · AI Skincare · ', size = 100, className = '', style = {} }) {
  const chars = text.split('');
  const radius = size / 2 - 14;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={`animate-spin-slow ${className}`} style={style} aria-hidden="true">
      {chars.map((char, i) => {
        const angle = (i / chars.length) * 360 - 90;
        const rad = (angle * Math.PI) / 180;
        const x = size / 2 + radius * Math.cos(rad);
        const y = size / 2 + radius * Math.sin(rad);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="9" fontWeight="700" letterSpacing="1" fill="var(--ink-2)" transform={`rotate(${angle + 90}, ${x}, ${y})`}>
            {char}
          </text>
        );
      })}
    </svg>
  );
}
