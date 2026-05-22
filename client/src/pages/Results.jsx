import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Download, ChevronRight } from 'lucide-react';
import { analysisApi } from '../services/api';
import { HealthScoreGauge, SkinTypeBadge, ConcernBar, ConcernHeatmap } from '../components/SkinReportCard';

export default function Results() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [routine, setRoutine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [tab, setTab] = useState('am');
  const [saving, setSaving] = useState(false);

  const handleSaveReport = () => {
    setSaving(true);
    const style = document.createElement('style');
    style.id = '__print_report';
    style.textContent = `
      @media print {
        nav, header, .no-print { display: none !important; }
        body { background: white !important; }
        .pt-20 { padding-top: 0 !important; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      }
    `;
    document.head.appendChild(style);
    setTimeout(() => {
      window.print();
      document.getElementById('__print_report')?.remove();
      setSaving(false);
    }, 150);
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await analysisApi.get(id);
        setAnalysis(data.analysis);
        setRoutine(data.analysis.routineId);
      } catch (err) {
        setError('Analysis not found.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-20" style={{ background: 'var(--bg)' }}>
      <div className="flex gap-2">
        <span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" />
      </div>
    </div>
  );

  if (error || !analysis) return (
    <div className="min-h-screen flex items-center justify-center pt-20 flex-col gap-4" style={{ background: 'var(--bg)' }}>
      <p style={{ color: 'var(--muted)' }}>{error || 'Analysis not found.'}</p>
      <Link to="/analyze" className="px-6 py-3 rounded-2xl font-700 text-sm" style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}>New analysis</Link>
    </div>
  );

  const concerns = analysis.concerns || [];
  const activeConcern = concerns[activeIdx];
  const steps = tab === 'am' ? routine?.amRoutine : routine?.pmRoutine;

  const fitzNames = { 1: 'Type I', 2: 'Type II', 3: 'Type III', 4: 'Type IV', 5: 'Type V', 6: 'Type VI' };

  return (
    <div className="pt-20 pb-20 min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        {/* Top bar */}
        <div className="flex items-center justify-between mb-7 no-print">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-700 cursor-pointer hover:opacity-70 transition-all" style={{ fontWeight: 700, color: 'var(--ink-2)' }}>
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex gap-2 no-print">
            <Link to="/analyze" className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-700 cursor-pointer" style={{ fontWeight: 700, background: 'white', border: '1px solid var(--line)', color: 'var(--ink)' }}>
              <RotateCcw size={13} /> Re-scan
            </Link>
            <button
              onClick={handleSaveReport}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-700 cursor-pointer transition-opacity"
              style={{ fontWeight: 700, background: 'var(--ink)', color: 'white', opacity: saving ? 0.7 : 1 }}
            >
              <Download size={13} /> {saving ? 'Preparing…' : 'Save report'}
            </button>
          </div>
        </div>

        {/* Hero summary card */}
        <div className="rounded-4xl p-8 mb-6 grid md:grid-cols-[auto_1fr_auto] gap-8 items-center" style={{ background: 'white', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--line)' }}>
          <div className="cutout w-32 h-36 flex-shrink-0" style={{ background: 'var(--peach-soft)' }}>
            <img src={analysis.imageUrl || 'https://images.unsplash.com/photo-1614108422863-86c7e0fbb893?w=300&h=360&fit=crop'} alt="Analyzed face" />
          </div>
          <div>
            <div className="eyebrow mb-3" style={{ fontSize: 11 }}>Your report · {new Date(analysis.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
            <h1 className="font-extrabold mb-3" style={{ fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-.03em', lineHeight: 1.05 }}>
              You have <span className="serif" style={{ color: 'var(--lav-deep)' }}>{analysis.skinType}</span> skin.
            </h1>
            <div className="flex flex-wrap gap-2 mb-3">
              <SkinTypeBadge skinType={analysis.skinType} />
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-700" style={{ background: 'var(--lav-soft)', color: 'var(--lav-deep)', fontWeight: 700 }}>
                {analysis.skinTypeConfidence}% confidence
              </span>
              {analysis.fitzpatrickScale && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-700" style={{ background: 'var(--butter-soft)', color: 'var(--butter-deep)', fontWeight: 700 }}>
                  Fitzpatrick {fitzNames[analysis.fitzpatrickScale]}
                </span>
              )}
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-700" style={{ background: 'var(--peach-soft)', color: 'var(--peach-deep)', fontWeight: 700 }}>
                {concerns.length} concerns detected
              </span>
            </div>
            <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
              The good news: all detected concerns are addressable in 4–8 weeks with the routine below.
            </p>
          </div>
          <div className="text-center hidden md:block">
            <div className="text-xs font-700 mb-2 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)', letterSpacing: '.08em' }}>Skin score</div>
            <HealthScoreGauge score={analysis.healthScore} size={140} />
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
          {/* Left col — heatmap */}
          <div className="rounded-4xl p-7" style={{ background: 'white', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--line)' }}>
            <div className="eyebrow mb-2" style={{ fontSize: 11 }}>Skin map</div>
            <h3 className="font-extrabold text-2xl mb-5" style={{ letterSpacing: '-.02em' }}>Tap a region to learn more</h3>
            <ConcernHeatmap imageUrl={analysis.imageUrl} concerns={concerns} activeIdx={activeIdx} onSelect={setActiveIdx} />
            {activeConcern && (
              <div className="mt-4 p-5 rounded-2xl" style={{ background: 'var(--bg)' }}>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-700 mb-3" style={{ background: activeConcern.color + '33', color: activeConcern.color, fontWeight: 700 }}>
                  {activeConcern.label || activeConcern.name}
                </span>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>{activeConcern.description}</p>
              </div>
            )}
          </div>

          {/* Right col */}
          <div className="flex flex-col gap-6">
            {/* Concerns list */}
            <div className="rounded-4xl p-7" style={{ background: 'white', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--line)' }}>
              <div className="eyebrow mb-4" style={{ fontSize: 11 }}>Concerns detected</div>
              <div className="flex flex-col gap-3">
                {concerns.map((concern, i) => (
                  <ConcernBar key={i} concern={concern} isActive={i === activeIdx} onClick={() => setActiveIdx(i)} />
                ))}
              </div>
            </div>

            {/* Routine preview */}
            {routine && (
              <div className="rounded-4xl p-7" style={{ background: 'white', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--line)' }}>
                <div className="flex items-center justify-between mb-5">
                  <div className="eyebrow" style={{ fontSize: 11 }}>Your routine</div>
                  <div className="flex gap-1 p-1 rounded-full" style={{ background: 'var(--bg)' }}>
                    {[['am', '☀ AM'], ['pm', '☾ PM']].map(([k, l]) => (
                      <button key={k} onClick={() => setTab(k)} className="px-3 py-1.5 rounded-full text-xs font-700 transition-all cursor-pointer" style={{ fontWeight: 700, background: tab === k ? 'var(--ink)' : 'transparent', color: tab === k ? 'white' : 'var(--ink)' }}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  {steps?.slice(0, 4).map((step, i) => (
                    <div key={i} className="grid gap-3 items-center" style={{ gridTemplateColumns: 'auto 1fr', borderTop: i > 0 ? '1px solid var(--line)' : 'none', paddingTop: i > 0 ? 12 : 0 }}>
                      <div className="w-8 h-8 rounded-xl grid place-items-center text-xs font-800 flex-shrink-0" style={{ background: i % 2 === 0 ? 'var(--lav-soft)' : 'var(--peach-soft)', color: i % 2 === 0 ? 'var(--lav-deep)' : 'var(--peach-deep)', fontWeight: 800 }}>
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      <div>
                        <div className="text-sm font-700" style={{ fontWeight: 700 }}>{step.name}</div>
                        <div className="text-xs" style={{ color: 'var(--muted)' }}>{step.keyIngredients?.slice(0, 2).join(' + ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/routine" className="mt-5 flex items-center justify-center gap-2 py-3 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5" style={{ background: 'var(--lav)', color: 'white', fontWeight: 700 }}>
                  View full routine <ChevronRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 px-6 py-4 rounded-2xl text-sm flex items-start gap-3" style={{ background: 'var(--butter-soft)', color: '#6b4c00' }}>
          <span>⚠️</span>
          <span>This analysis is AI-generated and for informational purposes only. It is not a medical diagnosis. Please consult a licensed dermatologist for serious or persistent skin concerns.</span>
        </div>
      </div>
    </div>
  );
}
