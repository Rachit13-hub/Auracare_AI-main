import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Camera, Brain, ShieldCheck, TrendingUp, MessageCircle, Star } from 'lucide-react';
import { Blob, DotGrid, Concentric, Squiggle, Sticker, HandUnderline } from '../components/Decorations';
import skinAnalysisHero from '../assets/skin-analysis-hero.jpg';

const MARQUEE_ITEMS = ['Skin Analysis', 'AI Routine Generator', 'Product Picks', 'Progress Tracking', 'Aura Chat', 'Fitzpatrick Support', 'SPF Reminders', 'Ingredient Science'];

const CONCERNS = [
  { label: 'Acne', color: 'var(--peach-soft)', text: 'var(--peach-deep)', icon: '⬡' },
  { label: 'Hyperpigmentation', color: 'var(--butter-soft)', text: '#8a6a14', icon: '◎' },
  { label: 'Dark Circles', color: 'var(--lav-soft)', text: 'var(--lav-deep)', icon: '◐' },
  { label: 'Redness', color: '#FCE4EC', text: '#C62828', icon: '◈' },
  { label: 'Wrinkles', color: '#E8F5E9', text: '#2E7D32', icon: '≋' },
  { label: 'Enlarged Pores', color: 'var(--peach-soft)', text: 'var(--peach-deep)', icon: '⊡' },
  { label: 'Uneven Texture', color: 'var(--lav-soft)', text: 'var(--lav-deep)', icon: '⬚' },
  { label: 'Dehydration', color: '#E3F2FD', text: '#1565C0', icon: '◇' },
];

const HOW_IT_WORKS = [
  { n: '01', icon: <Camera size={24} />, title: 'Take a selfie', desc: 'No makeup, natural light. Our AI guides you through the capture process.' },
  { n: '02', icon: <Brain size={24} />, title: 'AI analyzes your skin', desc: 'Our model classifies your skin type and detects up to 8 active concerns in seconds.' },
  { n: '03', icon: <Sparkles size={24} />, title: 'Get your report', desc: 'Receive a visual skin map, health score, personalized AM/PM routine, and product picks.' },
];

const TESTIMONIALS = [
  { name: 'Priya M.', skin: 'Combination', text: 'My hyperpigmentation has faded so much in 8 weeks. The routine is simple and the product picks are actually affordable!', score: 74, now: 87, img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
  { name: 'Ananya K.', skin: 'Oily', text: 'I\'ve tried every skincare app — Auracare is the first one that actually explained WHY each product was recommended. Game changer.', score: 61, now: 79, img: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop' },
  { name: 'Rhea S.', skin: 'Sensitive', text: 'Finally an app that works for sensitive skin! The ingredient warnings helped me avoid a reaction I\'d been having for months.', score: 55, now: 72, img: 'https://images.unsplash.com/photo-1542413188-0c44b6b1d2b6?w=100&h=100&fit=crop' },
];

export default function Home() {
  const revealRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }),
      { threshold: 0.1 }
    );
    revealRefs.current.forEach(el => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const addReveal = (el) => { if (el) revealRefs.current.push(el); };

  return (
    <div style={{ background: 'var(--bg)' }}>
      {/* HERO */}
      <section className="relative overflow-hidden" style={{ paddingTop: 100, paddingBottom: 80 }}>
        <Blob color="var(--lav-soft)" size={280} className="float" style={{ top: 80, left: -40 }} />
        <Blob color="var(--peach-soft)" size={200} className="float-slow" style={{ bottom: 40, right: -20, '--r': '15deg' }} />
        <DotGrid rows={6} cols={6} color="var(--peach)" size={5} gap={14} style={{ bottom: 60, left: 60 }} />
        <div className="absolute" style={{ top: 120, right: 240 }} aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32"><path d="M16 2 L17.5 14 L29 14 L20 21 L23 33 L16 26 L9 33 L12 21 L3 14 L14.5 14 Z" fill="var(--butter)"/></svg>
        </div>

        <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px', position: 'relative' }}>
          <div className="text-center" style={{ maxWidth: 900, margin: '0 auto' }}>
            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm font-600" style={{ background: 'white', border: '1px solid var(--line)', fontWeight: 600, boxShadow: 'var(--shadow-sm)' }}>
              <span className="w-2 h-2 rounded-full" style={{ background: 'var(--lav)' }} />
              AI skin analysis · v1.0 · Free forever
            </div>

            {/* Floating portrait left */}
            <div className="float absolute hidden lg:block" style={{ left: -10, top: 160, width: 110, height: 130, '--r': '-8deg' }}>
              <div className="cutout w-full h-full" style={{ background: 'var(--peach-soft)' }}>
                <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&h=400&fit=crop" alt="" />
              </div>
            </div>

            {/* Floating sticker right */}
            <Sticker color="var(--butter)" size={100} rotate={12} className="float-slow absolute hidden lg:grid" style={{ right: -10, top: 80 }}>
              <div>
                <div className="serif text-sm">Used by</div>
                <div className="font-extrabold text-2xl leading-none">250k+</div>
              </div>
            </Sticker>

            {/* Headline */}
            <h1 className="font-extrabold tracking-tight mb-6" style={{ fontSize: 'clamp(48px, 7vw, 96px)', lineHeight: 1.02, letterSpacing: '-.03em' }}>
              The smartest{' '}
              <span className="relative inline-block">
                <span className="serif" style={{ color: 'var(--lav-deep)' }}>mirror</span>
                <HandUnderline color="var(--butter)" />
              </span>
              {' '}you've ever owned.
            </h1>

            <p className="text-lg mx-auto mb-10" style={{ color: 'var(--ink-2)', maxWidth: 560, lineHeight: 1.7 }}>
              Upload a selfie. Get a clinical-grade skin analysis, personalized routine, and product recommendations — all in under 10 seconds. Free.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/analyze" className="inline-flex items-center gap-3 px-7 py-4 rounded-full font-700 text-base transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" style={{ background: 'var(--ink)', color: 'var(--bg-2)', fontWeight: 700 }}>
                Analyze my skin
                <span className="w-7 h-7 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>
                  <ArrowRight size={14} color="white" />
                </span>
              </Link>
              <Link to="/auth" className="inline-flex items-center gap-2 px-7 py-4 rounded-full font-700 text-base transition-all duration-200 hover:-translate-y-1" style={{ background: 'white', color: 'var(--ink)', border: '1px solid var(--line)', fontWeight: 700, boxShadow: 'var(--shadow-sm)' }}>
                Sign up free
              </Link>
            </div>

            {/* Social proof strip */}
            <div className="flex flex-wrap justify-center gap-6 mt-10 text-sm" style={{ color: 'var(--muted)', fontWeight: 600 }}>
              {['No app download', 'No subscription', 'GDPR-compliant', 'Works on any device'].map(item => (
                <span key={item} className="flex items-center gap-1.5">
                  <ShieldCheck size={13} color="var(--lav)" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Preview card */}
          <div ref={addReveal} className="reveal mt-16 rounded-4xl overflow-hidden mx-auto shadow-lg" style={{ maxWidth: 900, background: 'white', border: '1px solid var(--line)' }}>
            <div className="grid md:grid-cols-2">
              <div className="relative overflow-hidden aspect-square md:aspect-auto" style={{ background: 'var(--peach-soft)', minHeight: 280 }}>
                <img src={skinAnalysisHero} alt="AI skin analysis illustration" className="w-full h-full object-cover object-top" />
                {/* Overlay UI */}
                <div className="absolute inset-0 p-5 flex flex-col justify-between">
                  <div className="flex gap-2">
                    {[{ label: 'Combination skin', color: 'var(--peach-deep)' }, { label: '91% confidence', color: 'var(--lav)' }].map(b => (
                      <span key={b.label} className="px-3 py-1.5 rounded-full text-xs font-700" style={{ background: 'rgba(255,255,255,.9)', color: b.color, fontWeight: 700, backdropFilter: 'blur(8px)' }}>{b.label}</span>
                    ))}
                  </div>
                  {/* Scan lines */}
                  <div className="absolute left-0 right-0" style={{ top: '40%', height: 2, background: 'linear-gradient(90deg, transparent, var(--lav) 50%, transparent)', opacity: 0.6 }} />
                  {/* Concern dots — mapped to face zones matching illustration */}
                  <svg className="absolute inset-0 w-full h-full">
                    {[
                      {cx:'48%', cy:'30%', c:'var(--butter-deep)'},
                      {cx:'32%', cy:'50%', c:'var(--lav)'},
                      {cx:'64%', cy:'46%', c:'var(--peach-deep)'},
                      {cx:'50%', cy:'68%', c:'var(--lav)'},
                    ].map((d,i) => (
                      <g key={i}>
                        <circle cx={d.cx} cy={d.cy} r="16" fill={d.c} fillOpacity=".18"/>
                        <circle cx={d.cx} cy={d.cy} r="8" fill="none" stroke={d.c} strokeWidth="1.5" strokeDasharray="4 3"/>
                        <circle cx={d.cx} cy={d.cy} r="3" fill={d.c} fillOpacity=".8"/>
                      </g>
                    ))}
                  </svg>
                  <div className="px-4 py-2.5 rounded-2xl text-xs font-700" style={{ background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(8px)', color: 'var(--ink)', fontWeight: 700 }}>
                    4 concerns detected · Score 74/100
                  </div>
                </div>
              </div>
              <div className="p-8 flex flex-col gap-4">
                <div className="eyebrow" style={{ fontSize: 11 }}>Your personalized routine</div>
                <h3 className="font-extrabold text-2xl" style={{ letterSpacing: '-.02em' }}>AM Routine · Combination skin</h3>
                {[
                  { n: '01', t: 'Gentle gel cleanser', i: 'Centella + amino acids', c: 'var(--lav-soft)' },
                  { n: '02', t: '15% Vitamin C serum', i: 'L-ascorbic acid + ferulic', c: 'var(--butter-soft)' },
                  { n: '03', t: 'Niacinamide moisturizer', i: '5% niacinamide + ceramides', c: 'var(--peach-soft)' },
                  { n: '04', t: 'SPF 50 PA++++', i: 'Zinc oxide · matte finish', c: 'var(--lav-soft)' },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl grid place-items-center text-xs font-800 flex-shrink-0" style={{ background: s.c, fontWeight: 800 }}>{s.n}</div>
                    <div>
                      <div className="text-sm font-700" style={{ fontWeight: 700 }}>{s.t}</div>
                      <div className="text-xs" style={{ color: 'var(--muted)' }}>{s.i}</div>
                    </div>
                  </div>
                ))}
                <Link to="/analyze" className="mt-auto inline-flex items-center justify-center gap-2 py-3 rounded-2xl font-700 text-sm transition-all duration-200 hover:-translate-y-0.5" style={{ background: 'var(--lav)', color: 'white', fontWeight: 700 }}>
                  Get my routine →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee py-5" style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', background: 'var(--bg-2)' }}>
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-6 text-sm font-700" style={{ color: 'var(--ink-2)', fontWeight: 700 }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--lav)' }} />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative" style={{ padding: '100px 0' }}>
        <Blob color="var(--butter-soft)" size={300} style={{ top: -60, right: -60 }} />
        <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px', position: 'relative' }}>
          <div className="text-center mb-16">
            <div className="eyebrow mb-4">How it works</div>
            <h2 className="font-extrabold" style={{ fontSize: 'clamp(36px, 5vw, 64px)', letterSpacing: '-.03em' }}>
              From selfie to <span className="serif" style={{ color: 'var(--lav-deep)' }}>routine</span> in 10 seconds.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} ref={addReveal} className="reveal rounded-4xl p-8" style={{ background: 'white', border: '1px solid var(--line)', boxShadow: 'var(--shadow-sm)', transitionDelay: `${i * 100}ms` }}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl grid place-items-center" style={{ background: i === 0 ? 'var(--peach-soft)' : i === 1 ? 'var(--lav-soft)' : 'var(--butter-soft)', color: i === 0 ? 'var(--peach-deep)' : i === 1 ? 'var(--lav-deep)' : 'var(--butter-deep)' }}>
                    {step.icon}
                  </div>
                  <span className="font-extrabold text-4xl" style={{ color: 'var(--line)', fontWeight: 800 }}>{step.n}</span>
                </div>
                <h3 className="font-extrabold text-xl mb-3" style={{ letterSpacing: '-.02em' }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONCERNS WE DETECT */}
      <section id="concerns" style={{ padding: '80px 0', background: 'var(--bg-2)' }}>
        <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
          <div className="text-center mb-12">
            <div className="eyebrow mb-4">What we detect</div>
            <h2 className="font-extrabold" style={{ fontSize: 'clamp(32px, 4vw, 56px)', letterSpacing: '-.03em' }}>
              8 skin concerns. <span className="serif" style={{ color: 'var(--lav-deep)' }}>All addressed.</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {CONCERNS.map((c, i) => (
              <div key={i} ref={addReveal} className="reveal flex items-center gap-3 px-5 py-3 rounded-full" style={{ background: c.color, transitionDelay: `${i * 60}ms`, border: '1px solid rgba(0,0,0,.04)' }}>
                <span className="font-800 text-sm" style={{ fontWeight: 800, color: c.text }}>{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS */}
      <section style={{ padding: '100px 0' }}>
        <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
          <div className="grid lg:grid-cols-2 gap-8 items-center mb-16">
            <div>
              <div className="eyebrow mb-4">Progress tracking</div>
              <h2 className="font-extrabold mb-6" style={{ fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-.03em' }}>
                Watch your skin <span className="serif" style={{ color: 'var(--lav-deep)' }}>transform</span>.
              </h2>
              <p className="text-lg leading-relaxed mb-8" style={{ color: 'var(--ink-2)', maxWidth: 460 }}>
                Retake your analysis every 2 weeks. Track your skin score over time, log your AM/PM routines, and get Aura's insights on what's working.
              </p>
              <Link to="/analyze" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-700" style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}>
                Start tracking <ArrowRight size={16} />
              </Link>
            </div>
            <div ref={addReveal} className="reveal rounded-4xl p-6" style={{ background: 'white', border: '1px solid var(--line)', boxShadow: 'var(--shadow-md)' }}>
              <div className="eyebrow mb-3" style={{ fontSize: 11 }}>Skin health score · 90-day progress</div>
              <div className="flex items-end gap-3 mb-4">
                <div className="text-5xl font-extrabold" style={{ fontWeight: 800 }}>87</div>
                <div className="text-sm font-700 pb-1" style={{ fontWeight: 700, color: '#3F6B33' }}>↑ +25 pts</div>
              </div>
              {/* Mini chart */}
              <svg viewBox="0 0 300 80" className="w-full" style={{ overflow: 'visible' }}>
                <defs>
                  <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--lav)" stopOpacity=".25"/>
                    <stop offset="1" stopColor="var(--lav)" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                {[10,20,30,40,50,60,70].map(y => <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="var(--line)" strokeWidth=".5"/>)}
                <path d="M 0 62 L 25 58 L 50 60 L 75 50 L 100 42 L 125 45 L 150 35 L 175 28 L 200 22 L 225 18 L 250 20 L 275 12 L 300 6 L 300 80 L 0 80 Z" fill="url(#heroGrad)"/>
                <path d="M 0 62 L 25 58 L 50 60 L 75 50 L 100 42 L 125 45 L 150 35 L 175 28 L 200 22 L 225 18 L 250 20 L 275 12 L 300 6" stroke="var(--lav-deep)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div className="grid grid-cols-4 gap-3 mt-4">
                {[{label:'Streak',val:'21 days'},{label:'Adherence',val:'83%'},{label:'Concerns',val:'↓ 4→2'},{label:'Scans',val:'8 total'}].map(s => (
                  <div key={s.label} className="text-center">
                    <div className="font-800 text-sm" style={{ fontWeight: 800 }}>{s.val}</div>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chat feature */}
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div ref={addReveal} className="reveal order-2 lg:order-1 rounded-4xl overflow-hidden" style={{ background: 'var(--ink)', border: '1px solid rgba(255,255,255,.1)' }}>
              <div className="p-5" style={{ borderBottom: '1px solid rgba(255,255,255,.08)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>
                    <Sparkles size={18} color="white" />
                  </div>
                  <div>
                    <div className="font-700 text-sm text-white" style={{ fontWeight: 700 }}>Aura</div>
                    <div className="text-xs" style={{ color: 'rgba(255,255,255,.5)' }}>Your AI skincare assistant</div>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {[
                  { role: 'user', text: 'Why is retinol making my skin peel?' },
                  { role: 'assistant', text: 'That\'s completely normal for the first 2-4 weeks — it\'s called retinization. Your skin is adjusting to the increased cell turnover. Try buffering: apply moisturizer first, then retinol on top. This slows absorption and reduces irritation while your skin adapts.' },
                  { role: 'user', text: 'Can I use vitamin C and niacinamide together?' },
                  { role: 'assistant', text: 'Yes! The old advice that they cancel each other out is outdated. At typical concentrations (5-10%), they work perfectly together and actually complement each other — both brighten skin and protect the barrier. Use freely.' },
                ].map((msg, i) => (
                  <div key={i} className={`chat-bubble ${msg.role}`}>{msg.text}</div>
                ))}
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="eyebrow mb-4">AI chat assistant</div>
              <h2 className="font-extrabold mb-6" style={{ fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-.03em' }}>
                Meet <span className="serif" style={{ color: 'var(--lav-deep)' }}>Aura</span>, your skincare expert.
              </h2>
              <p className="text-lg leading-relaxed mb-8" style={{ color: 'var(--ink-2)', maxWidth: 460 }}>
                Ask anything — ingredient safety, routine order, what's causing your breakouts. Aura knows your skin analysis and gives personalized answers, not generic advice.
              </p>
              <Link to="/chat" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-700" style={{ background: 'var(--lav)', color: 'white', fontWeight: 700 }}>
                <MessageCircle size={16} /> Chat with Aura
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" style={{ padding: '100px 0', background: 'var(--bg-2)' }}>
        <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
          <div className="text-center mb-12">
            <div className="eyebrow mb-4">Real results</div>
            <h2 className="font-extrabold" style={{ fontSize: 'clamp(32px, 4vw, 56px)', letterSpacing: '-.03em' }}>
              Skin that actually <span className="serif" style={{ color: 'var(--lav-deep)' }}>glows</span>.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} ref={addReveal} className="reveal rounded-4xl p-7" style={{ background: 'white', border: '1px solid var(--line)', boxShadow: 'var(--shadow-sm)', transitionDelay: `${i * 100}ms` }}>
                <div className="flex gap-1 mb-4">
                  {Array(5).fill(null).map((_, j) => <Star key={j} size={14} fill="var(--butter-deep)" color="var(--butter-deep)" />)}
                </div>
                <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--ink-2)' }}>"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="cutout w-10 h-12" style={{ flexShrink: 0 }}>
                    <img src={t.img} alt={t.name} />
                  </div>
                  <div>
                    <div className="font-700 text-sm" style={{ fontWeight: 700 }}>{t.name}</div>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>{t.skin} skin · Score {t.score} → {t.now}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 32px' }}>
        <div className="rounded-4xl p-12 md:p-16 text-center relative overflow-hidden" style={{ background: 'var(--ink)', maxWidth: 900, margin: '0 auto' }}>
          <Blob color="rgba(139,124,255,.25)" size={300} style={{ top: -80, right: -80 }} />
          <Blob color="rgba(255,181,167,.15)" size={200} style={{ bottom: -60, left: -60 }} />
          <div className="relative">
            <h2 className="font-extrabold mb-5" style={{ fontSize: 'clamp(32px, 5vw, 60px)', letterSpacing: '-.03em', color: 'white' }}>
              Your skin. Finally <span className="serif" style={{ color: 'var(--butter)' }}>understood</span>.
            </h2>
            <p className="text-lg mb-8 mx-auto" style={{ color: 'rgba(255,255,255,.7)', maxWidth: 480 }}>
              No dermatologist appointment needed. Free skin analysis in 10 seconds.
            </p>
            <Link to="/analyze" className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-700 text-base transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" style={{ background: 'var(--butter)', color: 'var(--ink)', fontWeight: 700 }}>
              Analyze my skin now
              <span className="w-7 h-7 rounded-full grid place-items-center" style={{ background: 'var(--ink)' }}>
                <ArrowRight size={14} color="var(--butter)" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--line)', padding: '40px 32px' }}>
        <div className="container" style={{ maxWidth: 1240, margin: '0 auto' }}>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-2 font-extrabold text-lg">
              <div className="w-7 h-7 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>
                <Sparkles size={13} color="white" />
              </div>
              Aura<span className="serif" style={{ color: 'var(--lav-deep)' }}>Care</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              AI-powered skincare. Not medical advice. Always consult a dermatologist for serious concerns.
            </p>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>© 2026 AuraCare</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
