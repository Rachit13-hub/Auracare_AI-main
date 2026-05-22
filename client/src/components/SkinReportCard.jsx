import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export function HealthScoreGauge({ score = 74, size = 140 }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#B8D8B0' : score >= 60 ? '#8B7CFF' : '#FFB5A7';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--bg)" strokeWidth={10} />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-extrabold text-3xl leading-none" style={{ color: 'var(--ink)' }}>{score}</div>
        <div className="text-xs font-700 mt-0.5" style={{ color: 'var(--muted)', fontWeight: 700 }}>/ 100</div>
      </div>
    </div>
  );
}

export function SkinTypeBadge({ skinType }) {
  const colors = {
    oily: { bg: 'var(--butter-soft)', text: '#8a6a14' },
    dry: { bg: 'var(--lav-soft)', text: 'var(--lav-deep)' },
    combination: { bg: 'var(--peach-soft)', text: 'var(--peach-deep)' },
    normal: { bg: '#E8F5E9', text: '#2E7D32' },
    sensitive: { bg: '#FCE4EC', text: '#C62828' },
  };
  const c = colors[skinType] || colors.normal;
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-800 capitalize" style={{ background: c.bg, color: c.text, fontWeight: 800 }}>
      <ShieldCheck size={12} />
      {skinType} skin
    </span>
  );
}

export function ConcernBar({ concern, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-all duration-200 py-1"
      style={{ opacity: isActive ? 1 : 0.75 }}
    >
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: concern.color || 'var(--peach-deep)' }} />
        <div className="flex-1">
          <div className="flex justify-between text-xs font-700 mb-1.5" style={{ fontWeight: 700 }}>
            <span style={{ color: 'var(--ink)' }}>{concern.label || concern.name}</span>
            <span style={{ color: 'var(--muted)' }}>{concern.severity}%</span>
          </div>
          <div className="bar">
            <span style={{ width: `${concern.severity}%`, background: concern.color || 'var(--peach-deep)' }} />
          </div>
        </div>
      </div>
    </button>
  );
}

function isValidImageUrl(url) {
  if (!url) return false;
  if (url.startsWith('http://') || url.startsWith('https://')) return true;
  if (url.startsWith('data:') && url.includes(';base64,') && !url.endsWith(',placeholder')) return true;
  return false;
}

export function ConcernHeatmap({ imageUrl, concerns, activeIdx, onSelect }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const display = hoveredIdx !== null ? hoveredIdx : activeIdx;
  const validUrl = isValidImageUrl(imageUrl) ? imageUrl : null;

  return (
    <div className="relative rounded-3xl overflow-hidden" style={{ aspectRatio: '1', background: 'var(--peach-soft)' }}>
      {validUrl ? (
        <img src={validUrl} alt="Skin analysis" className="w-full h-full object-cover" style={{ display: 'block' }} />
      ) : (
        <div className="w-full h-full flex items-center justify-center" style={{ minHeight: 300 }}>
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>Image not available</span>
        </div>
      )}
      <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'all' }}>
        {concerns.map((concern, i) => (
          concern.regions?.map((region, j) => (
            <g
              key={`${i}-${j}`}
              onClick={() => onSelect(i)}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
              opacity={display === i ? 1 : 0.5}
            >
              <circle
                cx={`${region.cx}%`} cy={`${region.cy}%`}
                r={region.r + 10}
                fill={concern.color || 'var(--lav)'}
                fillOpacity={display === i ? 0.25 : 0.12}
              />
              <circle
                cx={`${region.cx}%`} cy={`${region.cy}%`}
                r={region.r}
                fill="none"
                stroke={concern.color || 'var(--lav)'}
                strokeWidth={display === i ? 2.5 : 1.5}
                strokeDasharray="5 4"
              />
            </g>
          ))
        ))}
      </svg>
    </div>
  );
}
