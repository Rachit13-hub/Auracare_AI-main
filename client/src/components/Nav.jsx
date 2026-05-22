
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const scrollToSection = (e, to) => {
    if (!to.startsWith('/#')) return;
    e.preventDefault();
    const id = to.slice(2);
    const doScroll = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(doScroll, 120);
    } else {
      doScroll();
    }
    setOpen(false);
  };

  const navLinks = user
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/analyze', label: 'Analyze' },
        { to: '/routine', label: 'Routine' },
        { to: '/products', label: 'Products' },
        { to: '/chat', label: 'Ask Aura' },
      ]
    : [
        { to: '/#how-it-works', label: 'How it works' },
        { to: '/#concerns', label: 'Concerns' },
        { to: '/#testimonials', label: 'Reviews' },
      ];

  if (location.pathname === '/auth') return null;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(246,243,238,0.95)' : 'rgba(246,243,238,0.6)',
        backdropFilter: 'blur(20px)',
        borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent',
        boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-extrabold text-xl tracking-tight" style={{ color: 'var(--ink)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--lav)' }}>
              <Sparkles size={16} color="white" strokeWidth={2.5} />
            </div>
            Aura<span className="serif" style={{ color: 'var(--lav-deep)' }}>Care</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid var(--line)', backdropFilter: 'blur(8px)' }}>
            {navLinks.map(link => {
              const isHash = link.to.startsWith('/#');
              const isActive = !isHash && location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={isHash ? (e) => scrollToSection(e, link.to) : undefined}
                  className="relative px-4 py-1.5 rounded-full text-sm transition-all duration-200"
                  style={{
                    fontWeight: isActive ? 700 : 600,
                    color: isActive ? 'var(--lav-deep)' : 'var(--ink)',
                    background: isActive ? 'white' : 'transparent',
                    boxShadow: isActive ? '0 1px 8px rgba(0,0,0,0.08)' : 'none',
                    letterSpacing: '-0.01em',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.8)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="flex items-center gap-2 text-sm" style={{ fontWeight: 600, color: 'var(--ink-2)' }}>
                  <div className="cutout w-8 h-9" style={{ background: 'var(--peach-soft)' }}>
                    {user.avatar
                      ? <img src={user.avatar} alt={user.name} />
                      : <div className="w-full h-full flex items-center justify-center text-sm font-bold" style={{ background: 'var(--lav-soft)', color: 'var(--lav-deep)' }}>{(user.name || user.email)[0].toUpperCase()}</div>
                    }
                  </div>
                  {user.name || user.email.split('@')[0]}
                </Link>
                <button onClick={handleLogout} className="text-sm px-4 py-2 rounded-full border transition-all" style={{ fontWeight: 600, color: 'var(--muted)', borderColor: 'var(--line)', background: 'white' }}>
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="text-sm px-4 py-2 rounded-full transition-all duration-200"
                  style={{ fontWeight: 600, color: 'var(--ink)', background: 'white', border: '1px solid var(--line)', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
                >
                  Sign in
                </Link>
                <Link
                  to="/analyze"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}
                >
                  Analyze my skin
                  <span className="w-5 h-5 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>→</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2 rounded-full transition-all" style={{ background: 'white', border: '1px solid var(--line)' }} onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden absolute left-4 right-4 rounded-3xl p-6 mt-2 shadow-xl" style={{ background: 'rgba(246,243,238,0.98)', border: '1px solid var(--line)', backdropFilter: 'blur(20px)' }}>
            <div className="flex flex-col gap-1">
              {navLinks.map(link => {
                const isHash = link.to.startsWith('/#');
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={isHash ? (e) => scrollToSection(e, link.to) : undefined}
                    className="px-4 py-3 rounded-2xl text-sm transition-all"
                    style={{ fontWeight: 600, color: 'var(--ink)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'white'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--line)' }}>
                {user ? (
                  <button onClick={handleLogout} className="w-full text-center py-3 rounded-2xl text-sm" style={{ fontWeight: 700, background: 'var(--ink)', color: 'white' }}>
                    Sign out
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <Link to="/auth" className="flex-1 text-center py-3 rounded-2xl text-sm border" style={{ fontWeight: 700, borderColor: 'var(--line)', background: 'white' }}>Sign in</Link>
                    <Link to="/analyze" className="flex-1 text-center py-3 rounded-2xl text-sm" style={{ fontWeight: 700, background: 'var(--ink)', color: 'white' }}>Analyze</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
