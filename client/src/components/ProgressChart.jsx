import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-2xl p-3 text-sm shadow-lg" style={{ background: 'white', border: '1px solid var(--line)', fontFamily: 'Manrope, sans-serif' }}>
        <div className="font-700 text-xs mb-1" style={{ fontWeight: 700, color: 'var(--muted)' }}>{label}</div>
        <div className="font-800 text-2xl" style={{ fontWeight: 800, color: 'var(--lav-deep)' }}>{payload[0].value}</div>
        <div className="text-xs" style={{ color: 'var(--muted)' }}>skin score</div>
      </div>
    );
  }
  return null;
};

export default function ProgressChart({ data = [], period = '3M' }) {
  const chartData = data.length > 0
    ? data.map(point => ({
        date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: point.healthScore,
      }))
    : [
        { date: 'Wk 1', score: 62 },
        { date: 'Wk 2', score: 65 },
        { date: 'Wk 3', score: 64 },
        { date: 'Wk 4', score: 68 },
        { date: 'Wk 5', score: 71 },
        { date: 'Wk 6', score: 70 },
        { date: 'Wk 7', score: 74 },
        { date: 'Wk 8', score: 76 },
        { date: 'Wk 9', score: 78 },
        { date: 'Wk 10', score: 81 },
        { date: 'Wk 11', score: 80 },
        { date: 'Wk 12', score: 84 },
        { date: 'Wk 13', score: 87 },
      ];

  const firstScore = chartData[0]?.score || 0;
  const lastScore = chartData[chartData.length - 1]?.score || 0;
  const delta = lastScore - firstScore;

  return (
    <div>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-4xl font-extrabold leading-none" style={{ fontWeight: 800 }}>{lastScore}</div>
          <div className="text-xs font-700 mt-1" style={{ fontWeight: 700, color: delta >= 0 ? '#3F6B33' : 'var(--peach-deep)' }}>
            {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)} pts since start
          </div>
        </div>
        <div className="flex gap-1">
          {['1M','3M','6M'].map((p, i) => (
            <button key={p} className="px-2.5 py-1 rounded-full text-xs font-700 transition-all" style={{ fontWeight: 700, background: p === period ? 'var(--ink)' : 'var(--bg)', color: p === period ? 'white' : 'var(--ink-2)' }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8B7CFF" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8B7CFF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--muted)', fontFamily: 'Manrope', fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis domain={[40, 100]} tick={{ fontSize: 10, fill: 'var(--muted)', fontFamily: 'Manrope', fontWeight: 600 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="score" stroke="#6B58F2" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 4, fill: '#6B58F2', strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 6 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
