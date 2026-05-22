import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import { User, Settings, Shield, Bell, Trash2, Save } from 'lucide-react';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', age: user?.age || '', gender: user?.gender || '' });
  const [prefs, setPrefs] = useState({ budget: user?.preferences?.budget || 'mid-range', isVegan: user?.preferences?.isVegan || false, isCrueltyFree: user?.preferences?.isCrueltyFree || false, isFragranceFree: user?.preferences?.isFragranceFree || false });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await authApi.updateProfile({ ...form, preferences: prefs });
      updateUser(data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User size={15} /> },
    { id: 'preferences', label: 'Preferences', icon: <Settings size={15} /> },
    { id: 'privacy', label: 'Privacy', icon: <Shield size={15} /> },
  ];

  return (
    <div className="min-h-screen pt-20 pb-20" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ maxWidth: 760, margin: '0 auto', padding: '0 32px' }}>
        {/* Header */}
        <div className="flex items-center gap-5 mb-8">
          <div className="cutout flex-shrink-0" style={{ width: 72, height: 84, background: 'var(--peach-soft)' }}>
            <div className="w-full h-full flex items-center justify-center font-extrabold text-2xl" style={{ background: 'var(--peach-soft)', color: 'var(--peach-deep)' }}>
              {(user?.name || user?.email || 'U')[0].toUpperCase()}
            </div>
          </div>
          <div>
            <h1 className="font-extrabold text-3xl" style={{ letterSpacing: '-.02em' }}>{user?.name || 'Your profile'}</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>{user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 p-1.5 rounded-2xl" style={{ background: 'white', border: '1px solid var(--line)', display: 'inline-flex' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-700 text-sm transition-all cursor-pointer"
              style={{ fontWeight: 700, background: activeTab === t.id ? 'var(--ink)' : 'transparent', color: activeTab === t.id ? 'white' : 'var(--ink-2)' }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Profile tab */}
        {activeTab === 'profile' && (
          <div className="rounded-4xl p-8" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-700 mb-2 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)' }}>Full name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full px-4 py-3.5 rounded-2xl text-sm outline-none"
                  style={{ background: 'var(--bg)', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
                  onFocus={e => e.target.style.borderColor = 'var(--lav)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-700 mb-2 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)' }}>Age</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                    placeholder="Your age"
                    min={13} max={120}
                    className="w-full px-4 py-3.5 rounded-2xl text-sm outline-none"
                    style={{ background: 'var(--bg)', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
                    onFocus={e => e.target.style.borderColor = 'var(--lav)'}
                    onBlur={e => e.target.style.borderColor = 'var(--line)'}
                  />
                </div>
                <div>
                  <label className="block text-xs font-700 mb-2 uppercase tracking-wider" style={{ fontWeight: 700, color: 'var(--muted)' }}>Gender</label>
                  <select
                    value={form.gender}
                    onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                    className="w-full px-4 py-3.5 rounded-2xl text-sm outline-none cursor-pointer"
                    style={{ background: 'var(--bg)', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
                  >
                    <option value="">Prefer not to say</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="non-binary">Non-binary</option>
                  </select>
                </div>
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
                style={{ fontWeight: 700, background: saved ? 'var(--green)' : 'var(--ink)', color: saved ? 'var(--ink)' : 'white' }}
              >
                {saved ? '✓ Saved!' : saving ? 'Saving…' : <><Save size={15} /> Save changes</>}
              </button>
            </div>
          </div>
        )}

        {/* Preferences tab */}
        {activeTab === 'preferences' && (
          <div className="rounded-4xl p-8" style={{ background: 'white', border: '1px solid var(--line)' }}>
            <div className="flex flex-col gap-6">
              <div>
                <label className="block text-sm font-700 mb-3" style={{ fontWeight: 700 }}>Budget preference</label>
                <div className="flex gap-3">
                  {[{ val: 'budget', label: 'Budget', desc: '< ₹500' }, { val: 'mid-range', label: 'Mid-range', desc: '₹500–₹1500' }, { val: 'premium', label: 'Premium', desc: '> ₹1500' }].map(opt => (
                    <button
                      key={opt.val}
                      onClick={() => setPrefs(p => ({ ...p, budget: opt.val }))}
                      className="flex-1 py-3 rounded-2xl font-700 text-sm transition-all cursor-pointer"
                      style={{ fontWeight: 700, background: prefs.budget === opt.val ? 'var(--ink)' : 'var(--bg)', color: prefs.budget === opt.val ? 'white' : 'var(--ink-2)', border: '1px solid var(--line)' }}
                    >
                      <div>{opt.label}</div>
                      <div className="font-400 text-xs mt-0.5 opacity-70">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-700 mb-3" style={{ fontWeight: 700 }}>Product preferences</div>
                <div className="flex flex-col gap-3">
                  {[
                    { key: 'isVegan', label: 'Vegan products only' },
                    { key: 'isCrueltyFree', label: 'Cruelty-free products only' },
                    { key: 'isFragranceFree', label: 'Fragrance-free products only' },
                  ].map(opt => (
                    <label key={opt.key} className="flex items-center justify-between p-4 rounded-2xl cursor-pointer" style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}>
                      <span className="text-sm font-600" style={{ fontWeight: 600 }}>{opt.label}</span>
                      <div
                        onClick={() => setPrefs(p => ({ ...p, [opt.key]: !p[opt.key] }))}
                        className="w-10 h-6 rounded-full relative transition-all cursor-pointer"
                        style={{ background: prefs[opt.key] ? 'var(--lav)' : 'var(--line)' }}
                      >
                        <div className="absolute w-4 h-4 rounded-full bg-white top-1 transition-all" style={{ left: prefs[opt.key] ? 'calc(100% - 20px)' : 4, boxShadow: '0 1px 4px rgba(0,0,0,.2)' }} />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={handleSave} disabled={saving} className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm cursor-pointer disabled:opacity-60" style={{ fontWeight: 700, background: saved ? 'var(--green)' : 'var(--ink)', color: saved ? 'var(--ink)' : 'white' }}>
                {saved ? '✓ Saved!' : saving ? 'Saving…' : <><Save size={15} /> Save preferences</>}
              </button>
            </div>
          </div>
        )}

        {/* Privacy tab */}
        {activeTab === 'privacy' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-4xl p-8" style={{ background: 'white', border: '1px solid var(--line)' }}>
              <h3 className="font-700 text-lg mb-2" style={{ fontWeight: 700 }}>Data & Privacy</h3>
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--ink-2)' }}>
                We take your privacy seriously. Images are processed in-memory and not stored unless you explicitly save your analysis. You can delete all your data at any time.
              </p>
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Images stored', val: 'Only if saved to analysis history' },
                  { label: 'Data retention', val: 'Until account deletion' },
                  { label: 'Third-party sharing', val: 'Never' },
                  { label: 'LLM context', val: 'Analysis data only, anonymized' },
                ].map(item => (
                  <div key={item.label} className="flex justify-between py-3" style={{ borderBottom: '1px solid var(--line)' }}>
                    <span className="text-sm font-600" style={{ fontWeight: 600 }}>{item.label}</span>
                    <span className="text-sm" style={{ color: 'var(--muted)' }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => { if (confirm('Sign out of AuraCare?')) logout(); }}
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm cursor-pointer"
              style={{ fontWeight: 700, background: 'white', border: '1.5px solid var(--line)', color: 'var(--ink-2)' }}
            >
              Sign out
            </button>
            <button
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-700 text-sm cursor-pointer"
              style={{ fontWeight: 700, background: '#FFF3F3', border: '1.5px solid #FFB5A7', color: 'var(--peach-deep)' }}
              onClick={() => alert('To delete your account, please email support@auracare.ai')}
            >
              <Trash2 size={15} /> Delete account & data
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
