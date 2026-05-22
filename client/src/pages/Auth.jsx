import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, ArrowRight, Chrome } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Blob } from '../components/Decorations';

export default function Auth() {
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [error, setError] = useState(searchParams.get('error') === 'oauth_failed' ? 'Google sign-in failed. Please try again.' : '');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        if (form.password.length < 8) { setError('Password must be at least 8 characters'); setLoading(false); return; }
        await register(form.email, form.password, form.name);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12" style={{ background: 'var(--ink)' }}>
        <Blob color="rgba(139,124,255,.3)" size={300} style={{ top: -60, right: -80 }} />
        <Blob color="rgba(255,181,167,.2)" size={200} style={{ bottom: 40, left: -40 }} />

        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl text-white relative">
          <div className="w-8 h-8 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>
            <Sparkles size={16} color="white" />
          </div>
          Aura<span className="font-normal italic" style={{ fontFamily: 'Fraunces, Georgia, serif', color: 'var(--butter)' }}>Care</span>
        </Link>

        <div className="relative">
          <div className="text-5xl font-extrabold text-white leading-tight mb-6" style={{ letterSpacing: '-.03em' }}>
            Your skin story<br />starts with a<br />
            <span className="font-normal italic" style={{ fontFamily: 'Fraunces, Georgia, serif', color: 'var(--butter)' }}>selfie</span>.
          </div>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,.65)' }}>
            Join 250,000+ people who discovered what their skin actually needs.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { val: '85%', label: 'Accuracy on skin type' },
              { val: '< 10s', label: 'Analysis time' },
              { val: '500+', label: 'Products in database' },
              { val: '92%', label: 'Users see improvement' },
            ].map(s => (
              <div key={s.label} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.1)' }}>
                <div className="text-2xl font-extrabold text-white" style={{ fontWeight: 800 }}>{s.val}</div>
                <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,.55)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs relative" style={{ color: 'rgba(255,255,255,.35)' }}>
          Not medical advice. Always consult a dermatologist for serious concerns.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full" style={{ maxWidth: 420 }}>
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 font-extrabold text-lg mb-8">
            <div className="w-7 h-7 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>
              <Sparkles size={13} color="white" />
            </div>
            Aura<span className="serif" style={{ color: 'var(--lav-deep)' }}>Care</span>
          </Link>

          <h1 className="font-extrabold text-3xl mb-2" style={{ letterSpacing: '-.02em' }}>
            {mode === 'login' ? 'Welcome back.' : 'Create account.'}
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="font-700 cursor-pointer" style={{ fontWeight: 700, color: 'var(--lav-deep)' }}>
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>

          {/* OAuth */}
          <button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl font-700 text-sm mb-6 transition-all hover:-translate-y-0.5 cursor-pointer" style={{ background: 'white', border: '1px solid var(--line)', boxShadow: 'var(--shadow-sm)', fontWeight: 700, color: 'var(--ink)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px" style={{ background: 'var(--line)' }} />
            <span className="text-xs font-700" style={{ color: 'var(--muted)', fontWeight: 700 }}>or</span>
            <div className="flex-1 h-px" style={{ background: 'var(--line)' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-700 mb-1.5" style={{ fontWeight: 700, color: 'var(--ink-2)' }}>Your name</label>
                <input
                  type="text"
                  placeholder="Priya Sharma"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-4 py-3.5 rounded-2xl text-sm font-500 outline-none transition-all"
                  style={{ background: 'white', border: '1.5px solid var(--line)', fontWeight: 500, color: 'var(--ink)' }}
                  onFocus={e => e.target.style.borderColor = 'var(--lav)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-700 mb-1.5" style={{ fontWeight: 700, color: 'var(--ink-2)' }}>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                className="w-full px-4 py-3.5 rounded-2xl text-sm outline-none transition-all"
                style={{ background: 'white', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
                onFocus={e => e.target.style.borderColor = 'var(--lav)'}
                onBlur={e => e.target.style.borderColor = 'var(--line)'}
              />
            </div>

            <div>
              <label className="block text-xs font-700 mb-1.5" style={{ fontWeight: 700, color: 'var(--ink-2)' }}>Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  className="w-full px-4 py-3.5 pr-12 rounded-2xl text-sm outline-none transition-all"
                  style={{ background: 'white', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
                  onFocus={e => e.target.style.borderColor = 'var(--lav)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer" style={{ color: 'var(--muted)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-4 py-3 rounded-2xl text-sm" style={{ background: '#FFF3F3', border: '1px solid #FFB5A7', color: 'var(--peach-deep)' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-700 text-sm transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}
            >
              {loading ? (
                <span className="flex gap-1.5">
                  <span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" />
                </span>
              ) : (
                <>{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-xs text-center mt-6" style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
            By continuing, you agree to our Terms of Service and Privacy Policy. Your images are processed in-memory and never shared.
          </p>
        </div>
      </div>
    </div>
  );
}
