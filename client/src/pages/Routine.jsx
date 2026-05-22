import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, AlertCircle, Sun, Moon } from 'lucide-react';
import { routineApi } from '../services/api';

function RoutineStep({ step, index, expanded, onToggle }) {
  const colors = ['var(--lav-soft)', 'var(--peach-soft)', 'var(--butter-soft)', 'var(--lav-soft)', 'var(--peach-soft)'];
  const textColors = ['var(--lav-deep)', 'var(--peach-deep)', '#8a6a14', 'var(--lav-deep)', 'var(--peach-deep)'];
  const c = colors[index % colors.length];
  const tc = textColors[index % textColors.length];

  return (
    <div className="rounded-3xl overflow-hidden transition-all duration-200" style={{ background: 'white', border: '1px solid var(--line)' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-5 text-left cursor-pointer hover:bg-gray-50 transition-all"
      >
        <div className="w-10 h-10 rounded-2xl grid place-items-center text-sm font-800 flex-shrink-0" style={{ background: c, color: tc, fontWeight: 800 }}>
          {String(index + 1).padStart(2, '0')}
        </div>
        <div className="flex-1">
          <div className="text-xs font-700 mb-0.5 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)', letterSpacing: '.08em' }}>{step.category}</div>
          <div className="font-700 text-sm" style={{ fontWeight: 700, color: 'var(--ink)' }}>{step.name}</div>
          {!expanded && (
            <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{step.keyIngredients?.slice(0, 2).join(' · ')}</div>
          )}
        </div>
        <div style={{ color: 'var(--muted)', flexShrink: 0 }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5">
          <div className="pt-4" style={{ borderTop: '1px solid var(--line)' }}>
            {/* Key ingredients */}
            {step.keyIngredients?.length > 0 && (
              <div className="mb-4">
                <div className="text-xs font-700 mb-2 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)' }}>Key ingredients</div>
                <div className="flex flex-wrap gap-2">
                  {step.keyIngredients.map(ing => (
                    <span key={ing} className="px-3 py-1 rounded-full text-xs font-600" style={{ fontWeight: 600, background: c, color: tc }}>{ing}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Instructions */}
            {step.instructions && (
              <div className="mb-4">
                <div className="text-xs font-700 mb-2 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)' }}>How to use</div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>{step.instructions}</p>
              </div>
            )}

            {/* Why */}
            {step.why && (
              <div className="p-3 rounded-2xl" style={{ background: 'var(--lav-soft)' }}>
                <div className="text-xs font-700 mb-1" style={{ fontWeight: 700, color: 'var(--lav-deep)' }}>Why this works</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--lav-deep)', opacity: 0.85 }}>{step.why}</p>
              </div>
            )}

            {/* Avoid */}
            {step.avoidIngredients?.length > 0 && (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-2xl" style={{ background: 'var(--peach-soft)' }}>
                <AlertCircle size={13} color="var(--peach-deep)" style={{ marginTop: 1, flexShrink: 0 }} />
                <div>
                  <div className="text-xs font-700 mb-0.5" style={{ fontWeight: 700, color: 'var(--peach-deep)' }}>Don't mix with</div>
                  <div className="text-xs" style={{ color: 'var(--peach-deep)', opacity: 0.85 }}>{step.avoidIngredients.join(', ')}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Routine() {
  const [routine, setRoutine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('am');
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    routineApi.getLatest()
      .then(({ data }) => setRoutine(data.routine))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const steps = tab === 'am' ? routine?.amRoutine : routine?.pmRoutine;

  const toggleStep = (i) => setExpanded(prev => ({ ...prev, [i]: !prev[i] }));

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-20" style={{ background: 'var(--bg)' }}>
      <div className="flex gap-2"><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /></div>
    </div>
  );

  if (!routine) return (
    <div className="min-h-screen flex items-center justify-center pt-20 flex-col gap-5" style={{ background: 'var(--bg)' }}>
      <div className="text-center">
        <div className="text-5xl mb-4">✨</div>
        <h2 className="font-extrabold text-2xl mb-3" style={{ letterSpacing: '-.02em' }}>No routine yet</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>Run a skin analysis to generate your personalized routine.</p>
        <Link to="/analyze" className="px-6 py-3 rounded-2xl font-700 text-sm" style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}>
          Analyze my skin
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-20" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ maxWidth: 860, margin: '0 auto', padding: '0 32px' }}>
        {/* Header */}
        <div className="mb-8">
          <div className="eyebrow mb-3" style={{ fontSize: 11 }}>Your routine</div>
          <h1 className="font-extrabold mb-3" style={{ fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-.03em' }}>
            {routine.skinType && <span className="capitalize">{routine.skinType}</span>} skin routine.
          </h1>
          {routine.notes && <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)', maxWidth: 560 }}>{routine.notes}</p>}
        </div>

        {/* Tab switcher */}
        <div className="flex gap-3 mb-6">
          {[['am', <Sun size={16} />, '☀ Morning'], ['pm', <Moon size={16} />, '☾ Evening']].map(([k, icon, label]) => (
            <button
              key={k}
              onClick={() => { setTab(k); setExpanded({}); }}
              className="flex items-center gap-2 px-5 py-3 rounded-full font-700 text-sm transition-all duration-200 cursor-pointer"
              style={{ fontWeight: 700, background: tab === k ? 'var(--ink)' : 'white', color: tab === k ? 'white' : 'var(--ink)', border: tab === k ? 'none' : '1px solid var(--line)', boxShadow: tab === k ? 'none' : 'var(--shadow-sm)' }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-3 mb-8">
          {steps?.map((step, i) => (
            <RoutineStep key={i} step={step} index={i} expanded={!!expanded[i]} onToggle={() => toggleStep(i)} />
          ))}
        </div>

        {/* Weekly treatments */}
        {routine.weeklyTreatments?.length > 0 && (
          <div className="rounded-4xl p-7 mb-8" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="eyebrow mb-4" style={{ fontSize: 11 }}>Weekly treatments</div>
            <div className="flex flex-col gap-4">
              {routine.weeklyTreatments.map((t, i) => (
                <div key={i} className="p-4 rounded-2xl" style={{ background: 'var(--lav-soft)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-700 text-sm" style={{ fontWeight: 700, color: 'var(--lav-deep)' }}>{t.name}</div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-700" style={{ background: 'var(--lav)', color: 'white', fontWeight: 700 }}>{t.frequency}</span>
                  </div>
                  {t.instructions && <p className="text-xs leading-relaxed" style={{ color: 'var(--lav-deep)', opacity: 0.8 }}>{t.instructions}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer + Products CTA */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 px-5 py-4 rounded-2xl text-xs flex items-start gap-2" style={{ background: 'var(--butter-soft)', color: '#6b4c00' }}>
            <span>⚠️</span>
            <span>Introduce one new active at a time. Always patch test. Wear SPF 50 daily when using actives.</span>
          </div>
          <Link to="/products" className="flex-shrink-0 flex items-center justify-center gap-2 px-6 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5" style={{ background: 'var(--ink)', color: 'white', fontWeight: 700, minHeight: 56 }}>
            See product picks →
          </Link>
        </div>
      </div>
    </div>
  );
}
