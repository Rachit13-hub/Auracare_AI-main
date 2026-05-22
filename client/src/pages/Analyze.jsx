import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { analysisApi } from '../services/api';
import { Blob } from '../components/Decorations';
import { useAuth } from '../context/AuthContext';

const ANALYZE_STAGES = [
  'Detecting face landmarks…',
  'Analyzing skin texture…',
  'Classifying skin type…',
  'Mapping concern regions…',
  'Generating your routine…',
];

export default function Analyze() {
  const [stage, setStage] = useState('upload'); // upload | analyzing | done
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const fileRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.');
      return;
    }
    setError('');
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target.result);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const startAnalysis = async () => {
    if (!selectedFile && !preview) { setError('Please select an image first.'); return; }
    if (!user) { navigate('/auth'); return; }

    setStage('analyzing');
    setProgress(0);
    setStepIdx(0);

    // Animate progress while uploading
    const progressInterval = setInterval(() => {
      setProgress(p => {
        const next = Math.min(p + 1.5, 90);
        setStepIdx(Math.min(ANALYZE_STAGES.length - 1, Math.floor((next / 100) * ANALYZE_STAGES.length)));
        return next;
      });
    }, 120);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('image', selectedFile);
      } else {
        // Demo mode — no file, use filename only
        formData.append('filename', 'demo-analysis');
      }

      const { data } = await analysisApi.upload(formData);
      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => navigate(`/results/${data.analysis._id}`), 500);
    } catch (err) {
      clearInterval(progressInterval);
      setStage('upload');
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    }
  };

  // UPLOAD SCREEN
  if (stage === 'upload') return (
    <div className="min-h-screen pt-20 pb-20 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Blob color="var(--peach-soft)" size={200} className="float" style={{ top: 80, left: 40 }} />
      <Blob color="var(--lav-soft)" size={240} className="float-slow" style={{ bottom: 60, right: 40 }} />

      <div className="container relative" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — instructions */}
          <div>
            <div className="eyebrow mb-5">Step 01 · Capture</div>
            <h1 className="font-extrabold mb-6" style={{ fontSize: 'clamp(40px, 5vw, 64px)', letterSpacing: '-.03em', lineHeight: 1.02 }}>
              Show us your{' '}
              <span className="relative inline-block">
                <span className="serif" style={{ color: 'var(--lav-deep)' }}>face</span>
                <svg className="absolute pointer-events-none" style={{ left: '-4%', bottom: '-.05em', width: '108%' }} viewBox="0 0 140 12" fill="none">
                  <path d="M3 9 Q 25 2, 50 8 T 100 8 T 137 8" stroke="var(--butter)" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
                </svg>
              </span>.
            </h1>
            <p className="text-lg mb-8" style={{ color: 'var(--ink-2)', maxWidth: 440, lineHeight: 1.7 }}>
              Find natural light. No makeup, no filters. Look straight at the camera. We'll handle the rest in about ten seconds.
            </p>
            <div className="flex flex-col gap-4">
              {[
                { n: '01', title: 'Front-facing portrait', desc: 'Camera at eye level' },
                { n: '02', title: 'Even, natural lighting', desc: 'Window light works best' },
                { n: '03', title: 'Bare skin', desc: 'Remove makeup & glasses' },
              ].map(step => (
                <div key={step.n} className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full grid place-items-center font-800 text-sm flex-shrink-0" style={{ background: 'white', boxShadow: 'var(--shadow-sm)', fontWeight: 800 }}>{step.n}</div>
                  <div>
                    <div className="font-700 text-sm" style={{ fontWeight: 700 }}>{step.title}</div>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — upload card */}
          <div className="rounded-4xl p-8 relative" style={{ background: 'white', boxShadow: 'var(--shadow-md)', border: '1px solid var(--line)' }}>
            {/* Sticker */}
            <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full grid place-items-center text-center font-medium" style={{ background: 'var(--butter)', fontFamily: 'Fraunces, serif', fontStyle: 'italic', fontSize: 11, transform: 'rotate(12deg)' }}>
              <div><div className="font-extrabold text-base leading-none">~10s</div><div>scan</div></div>
            </div>

            {/* Drop zone */}
            <div
              className="relative rounded-3xl border-2 border-dashed aspect-square mb-6 flex items-center justify-center overflow-hidden transition-all duration-200"
              style={{
                borderColor: dragOver ? 'var(--lav)' : preview ? 'transparent' : 'var(--line)',
                background: preview ? 'transparent' : 'var(--bg)',
              }}
              onDrop={handleDrop}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => !preview && fileRef.current?.click()}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Selected" className="w-full h-full object-cover" />
                  <button
                    onClick={e => { e.stopPropagation(); setSelectedFile(null); setPreview(null); }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full grid place-items-center transition-all cursor-pointer"
                    style={{ background: 'rgba(26,26,26,.7)' }}
                  >
                    <X size={14} color="white" />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 px-4 py-2.5 rounded-2xl flex items-center gap-2 text-sm font-700" style={{ background: 'rgba(255,255,255,.92)', backdropFilter: 'blur(8px)', fontWeight: 700, color: 'var(--ink)' }}>
                    <CheckCircle size={14} color="var(--lav-deep)" />
                    Image ready for analysis
                  </div>
                </>
              ) : (
                <div className="text-center p-8">
                  <svg viewBox="0 0 200 200" className="w-32 h-32 mx-auto mb-4" style={{ opacity: 0.4 }}>
                    <ellipse cx="100" cy="100" rx="60" ry="80" fill="none" stroke="var(--lav)" strokeWidth="2" strokeDasharray="6 6"/>
                    <circle cx="80" cy="85" r="4" fill="var(--lav)"/>
                    <circle cx="120" cy="85" r="4" fill="var(--lav)"/>
                    <path d="M85 125 Q 100 135 115 125" stroke="var(--lav)" strokeWidth="2" fill="none" strokeLinecap="round"/>
                  </svg>
                  <p className="text-sm font-600" style={{ fontWeight: 600, color: 'var(--muted)' }}>
                    {dragOver ? 'Drop image here' : 'Position your face inside the oval'}
                  </p>
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5 cursor-pointer"
                style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}
              >
                <Upload size={15} /> Upload photo
              </button>
              <button
                onClick={() => { setPreview('demo'); startAnalysis(); }}
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5 cursor-pointer"
                style={{ background: 'white', border: '1.5px solid var(--line)', fontWeight: 700, color: 'var(--ink)' }}
              >
                <Camera size={15} /> Try demo
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm" style={{ background: '#FFF3F3', color: 'var(--peach-deep)' }}>
                <AlertCircle size={14} /> {error}
              </div>
            )}

            {preview && preview !== 'demo' && !error && (
              <button
                onClick={startAnalysis}
                className="w-full py-4 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5 cursor-pointer"
                style={{ background: 'var(--lav)', color: 'white', fontWeight: 700 }}
              >
                Analyze my skin →
              </button>
            )}

            <p className="text-xs text-center mt-4" style={{ color: 'var(--muted)' }}>
              🔒 Your photo is processed in-memory and discarded immediately.
            </p>
          </div>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => handleFile(e.target.files[0])} />
    </div>
  );

  // ANALYZING SCREEN
  return (
    <div className="min-h-screen pt-20 pb-20 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Blob color="var(--lav-soft)" size={500} style={{ top: -80, left: '50%', transform: 'translateX(-50%)' }} />

      <div className="container relative" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Photo with scanning animation */}
          <div className="relative flex items-center justify-center">
            <div className="rounded-4xl overflow-hidden relative" style={{ width: 360, height: 460, maxWidth: '100%', background: 'var(--peach-soft)' }}>
              {preview && preview !== 'demo' ? (
                <img src={preview} alt="Analyzing" className="w-full h-full object-cover" style={{ filter: 'saturate(.9)' }} />
              ) : (
                <img src="https://images.unsplash.com/photo-1614108422863-86c7e0fbb893?w=600&h=750&fit=crop" alt="Sample" className="w-full h-full object-cover" style={{ filter: 'saturate(.9)' }} />
              )}
              {/* Scan line */}
              <div className="absolute left-0 right-0 pointer-events-none" style={{ top: `${progress}%`, height: 3, background: 'linear-gradient(90deg, transparent, var(--lav-deep), transparent)', boxShadow: '0 0 20px var(--lav)', transition: 'top .1s linear' }} />
              {/* Detected points */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {progress > 20 && <circle cx="40%" cy="38%" r="6" fill="var(--lav)" opacity=".9"><animate attributeName="r" values="4;8;4" dur="1.5s" repeatCount="indefinite"/></circle>}
                {progress > 35 && <circle cx="60%" cy="38%" r="6" fill="var(--lav)"><animate attributeName="r" values="4;8;4" dur="1.5s" begin="0.2s" repeatCount="indefinite"/></circle>}
                {progress > 50 && <circle cx="50%" cy="55%" r="5" fill="var(--peach-deep)"><animate attributeName="r" values="4;7;4" dur="1.5s" begin=".4s" repeatCount="indefinite"/></circle>}
                {progress > 65 && <circle cx="35%" cy="62%" r="4" fill="var(--butter-deep)"><animate attributeName="r" values="3;6;3" dur="1.5s" begin=".6s" repeatCount="indefinite"/></circle>}
                {progress > 75 && <circle cx="65%" cy="62%" r="4" fill="var(--butter-deep)"><animate attributeName="r" values="3;6;3" dur="1.5s" begin=".8s" repeatCount="indefinite"/></circle>}
              </svg>
            </div>
          </div>

          {/* Progress info */}
          <div>
            <div className="eyebrow mb-5">Analyzing…</div>
            <h1 className="font-extrabold mb-8" style={{ fontSize: 'clamp(36px, 4vw, 56px)', letterSpacing: '-.03em' }}>
              Reading your <span className="serif" style={{ color: 'var(--lav-deep)' }}>skin</span>.
            </h1>

            {/* Progress bar */}
            <div className="mb-8">
              <div className="flex justify-between text-xs font-700 mb-2" style={{ fontWeight: 700, color: 'var(--ink-2)' }}>
                <span>{ANALYZE_STAGES[stepIdx]}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--bg)' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: 'var(--lav)', transition: 'width .1s linear' }} />
              </div>
            </div>

            {/* Steps */}
            <div className="flex flex-col gap-3">
              {ANALYZE_STAGES.map((step, i) => (
                <div key={step} className="flex items-center gap-3 transition-all" style={{ opacity: i <= stepIdx ? 1 : 0.3 }}>
                  <div className="w-6 h-6 rounded-full grid place-items-center flex-shrink-0 text-xs" style={{
                    background: i < stepIdx ? 'var(--lav)' : i === stepIdx ? 'white' : 'var(--bg)',
                    border: i === stepIdx ? '2px solid var(--lav)' : 'none',
                    color: i < stepIdx ? 'white' : 'var(--ink)',
                    boxShadow: i === stepIdx ? '0 0 0 4px var(--lav-soft)' : 'none',
                  }}>
                    {i < stepIdx ? '✓' : ''}
                  </div>
                  <span className="text-sm font-600" style={{ fontWeight: 600, color: 'var(--ink)' }}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
