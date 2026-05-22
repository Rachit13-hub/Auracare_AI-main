import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function TrackingCalendar({ entries = [], onDateClick, currentMonth }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(
    currentMonth ? new Date(currentMonth + '-01') : new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const blanks = (firstDay + 6) % 7; // Mon start

  const entryMap = {};
  entries.forEach(e => { entryMap[e.date] = e; });

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const getDayStatus = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entry = entryMap[dateStr];
    const isToday = dateStr === today.toISOString().slice(0, 10);
    const isFuture = new Date(dateStr) > today;
    return { entry, isToday, isFuture, dateStr };
  };

  // Calculate streak
  let streak = 0;
  const todayStr = today.toISOString().slice(0, 10);
  let checkDate = new Date(todayStr);
  while (true) {
    const ds = checkDate.toISOString().slice(0, 10);
    const e = entryMap[ds];
    if (e && (e.amCompleted || e.pmCompleted)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else break;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="eyebrow" style={{ fontSize: 11 }}>Streak calendar</div>
          <h3 className="text-xl font-extrabold mt-2" style={{ letterSpacing: '-.02em' }}>
            {monthName} · {streak > 0 ? `${streak}-day streak 🔥` : 'Start your streak!'}
          </h3>
        </div>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="w-8 h-8 rounded-full grid place-items-center hover:bg-white/60 transition-all cursor-pointer" style={{ background: 'var(--bg)' }}>
            <ChevronLeft size={16} />
          </button>
          <button onClick={nextMonth} className="w-8 h-8 rounded-full grid place-items-center hover:bg-white/60 transition-all cursor-pointer" style={{ background: 'var(--bg)' }}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1.5 mb-2">
        {['M','T','W','T','F','S','S'].map((d, i) => (
          <div key={i} className="text-center text-xs font-700" style={{ fontWeight: 700, color: 'var(--muted)' }}>{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {Array(blanks).fill(null).map((_, i) => <div key={`b-${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
          const { entry, isToday, isFuture, dateStr } = getDayStatus(day);
          const both = entry?.amCompleted && entry?.pmCompleted;
          const one = entry?.amCompleted || entry?.pmCompleted;

          return (
            <button
              key={day}
              onClick={() => !isFuture && onDateClick?.(dateStr, entry)}
              disabled={isFuture}
              className="aspect-square rounded-xl grid place-items-center text-xs font-700 relative transition-all duration-200 cursor-pointer disabled:cursor-default hover:scale-105 disabled:hover:scale-100"
              style={{
                fontWeight: 700,
                background: both ? 'var(--lav)' : one ? 'var(--lav-soft)' : 'var(--bg)',
                color: both ? 'white' : one ? 'var(--lav-deep)' : 'var(--ink-2)',
                border: isToday ? '2px solid var(--ink)' : '2px solid transparent',
                opacity: isFuture ? 0.3 : 1,
                fontSize: 11,
              }}
            >
              {day}
              {both && <span className="absolute top-0.5 right-1 text-xs opacity-80">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-4 text-xs font-600" style={{ fontWeight: 600, color: 'var(--muted)' }}>
        {[
          { bg: 'var(--lav)', label: 'AM + PM' },
          { bg: 'var(--lav-soft)', label: 'One done' },
          { bg: 'var(--bg)', label: 'Missed' },
        ].map(item => (
          <span key={item.label} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm" style={{ background: item.bg, border: '1px solid var(--line)' }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
