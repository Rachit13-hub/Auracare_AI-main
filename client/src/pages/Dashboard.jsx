import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, CheckCircle, Circle } from 'lucide-react';
import { analysisApi, trackingApi, routineApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TrackingCalendar from '../components/TrackingCalendar';
import ProgressChart from '../components/ProgressChart';
import { Blob } from '../components/Decorations';

export default function Dashboard() {
  const { user } = useAuth();
  const [routine, setRoutine] = useState(null);
  const [progressData, setProgressData] = useState([]);
  const [calendarEntries, setCalendarEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [todayEntry, setTodayEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('am');
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);

  useEffect(() => {
    Promise.all([
      routineApi.getLatest().catch(() => null),
      analysisApi.getProgress().catch(() => null),
      trackingApi.getCalendar(currentMonth).catch(() => null),
      trackingApi.getStats().catch(() => null),
      analysisApi.getHistory({ limit: 4 }).catch(() => null),
      trackingApi.getToday().catch(() => null),
    ]).then(([r, p, c, s, h, t]) => {
      if (r) setRoutine(r.data.routine);
      if (p) setProgressData(p.data.progressPoints);
      if (c) setCalendarEntries(c.data.entries);
      if (s) setStats(s.data);
      if (h) setAnalyses(h.data.analyses);
      if (t) setTodayEntry(t.data.entry);
    }).finally(() => setLoading(false));
  }, []);

  const latestAnalysis = analyses[0];
  const firstAnalysis = analyses[analyses.length - 1];
  const currentScore = latestAnalysis?.healthScore || 0;
  const firstScore = firstAnalysis?.healthScore || 0;
  const scoreDelta = currentScore - firstScore;

  const steps = tab === 'am' ? routine?.amRoutine : routine?.pmRoutine;
  const amDone = todayEntry?.amCompleted;
  const pmDone = todayEntry?.pmCompleted;

  const handleCheckIn = async (period) => {
    setSaving(true);
    try {
      const payload = { date: today, amCompleted: period === 'am' ? !amDone : !!amDone, pmCompleted: period === 'pm' ? !pmDone : !!pmDone };
      const { data } = await trackingApi.checkIn(payload);
      setTodayEntry(data.entry);
      // Refresh calendar
      const { data: calData } = await trackingApi.getCalendar(currentMonth);
      setCalendarEntries(calData.entries);
      const { data: statsData } = await trackingApi.getStats();
      setStats(statsData);
    } catch {}
    setSaving(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-20" style={{ background: 'var(--bg)' }}>
      <div className="flex gap-2"><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /></div>
    </div>
  );

  const firstName = user?.name?.split(' ')[0] || user?.email?.split('@')[0] || 'there';

  return (
    <div className="min-h-screen pt-20 pb-20 relative" style={{ background: 'var(--bg)' }}>
      <Blob color="var(--lav-soft)" size={200} style={{ top: 80, right: -40 }} />

      <div className="container relative" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
          <div className="flex items-center gap-5">
            <div className="cutout flex-shrink-0" style={{ width: 72, height: 84, background: 'var(--peach-soft)' }}>
              <div className="w-full h-full flex items-center justify-center font-extrabold text-2xl" style={{ background: 'var(--peach-soft)', color: 'var(--peach-deep)' }}>
                {firstName[0]?.toUpperCase()}
              </div>
            </div>
            <div>
              <div className="eyebrow" style={{ fontSize: 11 }}>
                {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}
              </div>
              <h1 className="font-extrabold mt-2" style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', letterSpacing: '-.03em' }}>
                Hey <span className="serif" style={{ color: 'var(--lav-deep)' }}>{firstName}</span>.
              </h1>
              {stats && (
                <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                  {stats.streak > 0 ? `${stats.streak}-day streak · ` : ''}
                  {amDone && pmDone ? 'Both routines done today 🎉' : amDone ? 'AM done · PM pending' : pmDone ? 'PM done · AM pending' : 'No check-in today yet'}
                  {latestAnalysis ? ` · Score ${currentScore}` : ''}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/analyze" className="px-4 py-2.5 rounded-2xl font-700 text-sm cursor-pointer" style={{ fontWeight: 700, background: 'white', border: '1px solid var(--line)', color: 'var(--ink)' }}>New scan ↗</Link>
            <Link to="/chat" className="px-4 py-2.5 rounded-2xl font-700 text-sm cursor-pointer" style={{ fontWeight: 700, background: 'var(--lav)', color: 'white' }}>Ask Aura ✦</Link>
          </div>
        </div>

        {/* Stat strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { k: 'Skin score', v: currentScore || '—', d: scoreDelta > 0 ? `↑ +${scoreDelta} pts` : scoreDelta < 0 ? `↓ ${scoreDelta} pts` : 'First scan', c: 'var(--lav)' },
            { k: 'Streak', v: stats?.streak > 0 ? `${stats.streak} days` : '0 days', d: stats?.streak >= 7 ? '🔥 Keep going!' : 'Check in daily', c: 'var(--peach)' },
            { k: 'Adherence', v: stats?.adherence ? `${stats.adherence}%` : '—', d: 'Last 30 days', c: 'var(--butter)' },
            { k: 'Total scans', v: analyses.length || 0, d: 'Since joining', c: 'var(--green)' },
          ].map(s => (
            <div key={s.k} className="rounded-3xl p-5 relative overflow-hidden" style={{ background: 'white', border: '1px solid var(--line)' }}>
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full opacity-20" style={{ background: s.c }} />
              <div className="text-xs font-700 uppercase tracking-wider mb-2" style={{ fontWeight: 700, color: 'var(--muted)', letterSpacing: '.08em' }}>{s.k}</div>
              <div className="text-3xl font-extrabold leading-none" style={{ fontWeight: 800 }}>{s.v}</div>
              <div className="text-xs mt-2 font-600" style={{ fontWeight: 600, color: 'var(--ink-2)' }}>{s.d}</div>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 mb-6">
          {/* Today's routine */}
          <div className="rounded-4xl p-7" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="eyebrow" style={{ fontSize: 11 }}>Today's routine</div>
                <h3 className="font-extrabold text-2xl mt-2" style={{ letterSpacing: '-.02em' }}>
                  {steps?.filter(s => s.completed)?.length || 0}/{steps?.length || 0} done
                </h3>
              </div>
              <div className="flex gap-1 p-1 rounded-full" style={{ background: 'var(--bg)' }}>
                {[['am', '☀ AM'], ['pm', '☾ PM']].map(([k, l]) => (
                  <button key={k} onClick={() => setTab(k)} className="px-3 py-2 rounded-full font-700 text-xs transition-all cursor-pointer" style={{ fontWeight: 700, background: tab === k ? 'var(--ink)' : 'transparent', color: tab === k ? 'white' : 'var(--ink)' }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {routine ? (
              <>
                <div className="flex flex-col gap-2.5 mb-5">
                  {steps?.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all" style={{ background: 'var(--bg)' }}>
                      <div className="w-9 h-9 rounded-xl grid place-items-center font-800 text-sm flex-shrink-0" style={{ background: i % 2 === 0 ? 'var(--lav-soft)' : 'var(--peach-soft)', color: i % 2 === 0 ? 'var(--lav-deep)' : 'var(--peach-deep)', fontWeight: 800 }}>
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1">
                        <div className="font-700 text-sm" style={{ fontWeight: 700 }}>{s.name}</div>
                        <div className="text-xs" style={{ color: 'var(--muted)' }}>{s.keyIngredients?.slice(0, 2).join(' · ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => handleCheckIn(tab)}
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
                  style={{ fontWeight: 700, background: (tab === 'am' ? amDone : pmDone) ? 'var(--green)' : 'var(--ink)', color: 'var(--ink)' }}
                >
                  {(tab === 'am' ? amDone : pmDone) ? (
                    <><CheckCircle size={15} color="var(--ink)" /> {tab.toUpperCase()} routine logged ✓</>
                  ) : (
                    <>Log {tab.toUpperCase()} routine done ✓</>
                  )}
                </button>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>No routine yet. Run an analysis to get started.</p>
                <Link to="/analyze" className="px-5 py-2.5 rounded-2xl font-700 text-sm" style={{ fontWeight: 700, background: 'var(--lav)', color: 'white' }}>Analyze my skin</Link>
              </div>
            )}
          </div>

          {/* Progress chart */}
          <div className="rounded-4xl p-7" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="eyebrow mb-2" style={{ fontSize: 11 }}>Skin health</div>
            <ProgressChart data={progressData} />
            {latestAnalysis && (
              <div className="mt-5 p-4 rounded-2xl" style={{ background: 'var(--lav-soft)' }}>
                <span className="font-600 italic text-sm" style={{ fontFamily: 'Fraunces, serif', color: 'var(--lav-deep)' }}>Aura says: </span>
                <span className="text-xs" style={{ color: 'var(--ink-2)' }}>
                  {scoreDelta > 0
                    ? `Great progress! Your skin score has improved ${scoreDelta} points since your first scan. Keep up the consistency.`
                    : 'Consistency is key in skincare. Keep following your routine daily for best results.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Calendar + Concern deltas */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="rounded-4xl p-7" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <TrackingCalendar entries={calendarEntries} currentMonth={currentMonth} />
          </div>

          <div className="rounded-4xl p-7" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="eyebrow mb-4" style={{ fontSize: 11 }}>Concern progress · last 90 days</div>
            {latestAnalysis?.concerns?.length > 0 ? (
              <div className="flex flex-col gap-5">
                {latestAnalysis.concerns.slice(0, 4).map((concern, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm font-700 mb-2" style={{ fontWeight: 700 }}>
                      <span>{concern.label || concern.name}</span>
                      <span style={{ color: '#3F6B33', fontSize: 12 }}>Tracking</span>
                    </div>
                    <div className="relative h-2 rounded-full" style={{ background: 'var(--bg)' }}>
                      <div className="absolute inset-y-0 left-0 rounded-full transition-all" style={{ width: `${concern.severity}%`, background: concern.color || 'var(--peach-deep)' }} />
                    </div>
                    <div className="flex justify-between mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                      <span>Current: {concern.severity}%</span>
                      <span>Goal: &lt;20%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: 'var(--muted)' }}>Run your first analysis to track progress.</p>
                <Link to="/analyze" className="mt-4 inline-block px-5 py-2.5 rounded-2xl font-700 text-sm" style={{ fontWeight: 700, background: 'var(--ink)', color: 'white' }}>Get started</Link>
              </div>
            )}
          </div>
        </div>

        {/* Scan history */}
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
          <div className="rounded-4xl p-7" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="eyebrow" style={{ fontSize: 11 }}>Your scans</div>
                <h3 className="font-extrabold text-xl mt-2" style={{ letterSpacing: '-.02em' }}>Before & after</h3>
              </div>
              <Link to="/analyze" className="px-4 py-2 rounded-2xl font-700 text-xs cursor-pointer" style={{ fontWeight: 700, background: 'white', border: '1px solid var(--line)', color: 'var(--ink)' }}>+ New scan</Link>
            </div>
            {analyses.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {analyses.map((a, i) => (
                  <Link key={i} to={`/results/${a._id}`} className="block">
                    <div className="rounded-2xl overflow-hidden aspect-[4/5] relative" style={{ background: 'var(--bg)', border: i === 0 ? '2px solid var(--ink)' : '1px solid var(--line)' }}>
                      {a.imageUrl
                        ? <img src={a.imageUrl} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-2xl" style={{ background: 'var(--peach-soft)' }}>✨</div>
                      }
                      {i === 0 && <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full text-xs font-700" style={{ background: 'var(--ink)', color: 'white', fontWeight: 700, fontSize: 9 }}>Latest</div>}
                    </div>
                    <div className="mt-1.5 text-xs font-700" style={{ fontWeight: 700 }}>{new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>Score {a.healthScore}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: 'var(--muted)' }}>No scans yet.</p>
                <Link to="/analyze" className="mt-4 inline-block px-5 py-2.5 rounded-2xl font-700 text-sm" style={{ fontWeight: 700, background: 'var(--ink)', color: 'white' }}>Analyze now</Link>
              </div>
            )}
          </div>

          {/* Aura suggestion card */}
          <div className="rounded-4xl p-7 relative overflow-hidden" style={{ background: 'var(--ink)', color: 'white' }}>
            <Blob color="rgba(139,124,255,.25)" size={200} style={{ bottom: -60, right: -40 }} />
            <div className="eyebrow relative" style={{ fontSize: 11, color: 'var(--butter)' }}>This week from Aura</div>
            <h3 className="font-extrabold text-2xl mt-3 mb-4 relative" style={{ letterSpacing: '-.02em', color: 'white' }}>
              Aura's <span className="font-normal italic" style={{ fontFamily: 'Fraunces, serif', color: 'var(--butter)' }}>suggested</span> focus
            </h3>
            <p className="text-sm mb-6 relative" style={{ color: 'rgba(255,255,255,.7)', lineHeight: 1.7 }}>
              {latestAnalysis
                ? `Your ${latestAnalysis.skinType} skin routine is building great momentum. Focus on consistency over the next 2 weeks — results from actives like Vitamin C and niacinamide compound over time.`
                : 'Start with your first skin analysis to get personalized AI insights and routine recommendations tailored to your skin.'}
            </p>
            <div className="flex gap-3 relative">
              <Link to="/analyze" className="px-4 py-2.5 rounded-2xl font-700 text-sm cursor-pointer" style={{ fontWeight: 700, background: 'var(--butter)', color: 'var(--ink)' }}>
                {latestAnalysis ? 'New scan ↑' : 'Start analysis'}
              </Link>
              <Link to="/chat" className="px-4 py-2.5 rounded-2xl font-700 text-sm cursor-pointer" style={{ fontWeight: 700, color: 'rgba(255,255,255,.8)', border: '1px solid rgba(255,255,255,.2)' }}>
                Ask Aura
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
