import { useEffect, useRef, useState, useCallback } from 'react';
import { Send, Trash2, Sparkles, AlertCircle, Plus, MessageSquare, ChevronRight } from 'lucide-react';
import { chatApi, analysisApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const QUICK_QUESTIONS = [
  'What ingredients are best for my skin type?',
  'Can I use retinol and vitamin C together?',
  'Why is my skin getting worse before it gets better?',
  'How do I layer my skincare products correctly?',
  "What's causing my T-zone to be oily?",
];

function timeLabel(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Chat() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [latestAnalysisId, setLatestAnalysisId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load sessions and analysis context on mount
  useEffect(() => {
    chatApi.getSessions().then(({ data }) => {
      const list = data.sessions || [];
      setSessions(list);
      if (list.length > 0) {
        setActiveSessionId(list[0]._id);
      }
    }).catch(() => {});

    analysisApi.getHistory({ limit: 1 }).then(({ data }) => {
      if (data.analyses?.[0]) setLatestAnalysisId(data.analyses[0]._id);
    }).catch(() => {});
  }, []);

  // Load messages when active session changes
  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    chatApi.getHistory(activeSessionId)
      .then(({ data }) => setMessages(data.messages || []))
      .catch(() => setMessages([]));
  }, [activeSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const createNewSession = async () => {
    try {
      const { data } = await chatApi.createSession();
      const newSession = data.session;
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSession._id);
      setMessages([]);
      inputRef.current?.focus();
    } catch {}
  };

  const selectSession = (id) => {
    if (id === activeSessionId) return;
    setActiveSessionId(id);
  };

  const sendMessage = async (content = input.trim()) => {
    if (!content || loading) return;
    setInput('');
    setLoading(true);

    const userMsg = { role: 'user', content, _id: Date.now(), createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);

    const assistantMsg = { role: 'assistant', content: '', _id: Date.now() + 1, createdAt: new Date().toISOString(), _streaming: true };
    setMessages(prev => [...prev, assistantMsg]);
    setStreaming(true);

    try {
      let fullContent = '';
      const result = await chatApi.sendMessage(content, latestAnalysisId, (chunk) => {
        fullContent += chunk;
        setMessages(prev => prev.map(m => m._streaming ? { ...m, content: fullContent } : m));
      }, activeSessionId);

      const finalContent = result?.content || fullContent;
      const returnedSessionId = result?.sessionId;

      setMessages(prev => prev.map(m => m._streaming ? { ...m, content: finalContent, _streaming: false } : m));

      // If a new session was created server-side, update state
      if (returnedSessionId && returnedSessionId !== activeSessionId) {
        setActiveSessionId(returnedSessionId);
        const { data } = await chatApi.getSessions();
        setSessions(data.sessions || []);
      } else {
        // Refresh session list to update title + timestamp
        chatApi.getSessions().then(({ data }) => setSessions(data.sessions || [])).catch(() => {});
      }
    } catch {
      setMessages(prev => prev.map(m => m._streaming ? { ...m, content: 'Sorry, I ran into an issue. Please try again.', _streaming: false } : m));
    } finally {
      setLoading(false);
      setStreaming(false);
      inputRef.current?.focus();
    }
  };

  const deleteSession = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this conversation?')) return;
    await chatApi.deleteSession(id).catch(() => {});
    const updated = sessions.filter(s => s._id !== id);
    setSessions(updated);
    if (activeSessionId === id) {
      setActiveSessionId(updated[0]?._id || null);
      setMessages([]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const activeSession = sessions.find(s => s._id === activeSessionId);

  return (
    <div className="flex pt-16" style={{ height: '100vh', background: 'var(--bg)', overflow: 'hidden' }}>

      {/* ── Left Sidebar ── */}
      <div
        className="flex-shrink-0 flex flex-col transition-all duration-200"
        style={{
          width: sidebarOpen ? 260 : 0,
          minWidth: sidebarOpen ? 260 : 0,
          overflow: 'hidden',
          background: 'var(--bg-2)',
          borderRight: '1px solid var(--line)',
        }}
      >
        <div className="flex flex-col h-full" style={{ width: 260 }}>
          {/* New conversation button */}
          <div className="p-4 flex-shrink-0">
            <button
              onClick={createNewSession}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-600 transition-all hover:opacity-90 cursor-pointer"
              style={{ fontWeight: 600, background: 'var(--ink)', color: 'white', letterSpacing: '-.01em' }}
            >
              <Plus size={15} />
              New conversation
            </button>
          </div>

          {/* Sessions list */}
          <div className="flex-1 overflow-y-auto px-3 pb-4">
            {sessions.length > 0 && (
              <div className="mb-2 px-1">
                <span className="text-xs font-700 tracking-widest uppercase" style={{ color: 'var(--muted)', letterSpacing: '0.1em' }}>Recent</span>
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              {sessions.map(session => (
                <button
                  key={session._id}
                  onClick={() => selectSession(session._id)}
                  className="group w-full text-left px-3 py-2.5 rounded-xl transition-all cursor-pointer relative"
                  style={{
                    background: session._id === activeSessionId ? 'var(--lav-soft)' : 'transparent',
                    border: session._id === activeSessionId ? '1px solid rgba(139,92,246,.15)' : '1px solid transparent',
                  }}
                >
                  <div className="flex items-start gap-2">
                    <MessageSquare size={13} className="flex-shrink-0 mt-0.5" style={{ color: session._id === activeSessionId ? 'var(--lav-deep)' : 'var(--muted)' }} />
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-sm truncate leading-snug"
                        style={{
                          fontWeight: session._id === activeSessionId ? 600 : 400,
                          color: session._id === activeSessionId ? 'var(--ink)' : 'var(--ink)',
                          maxWidth: 165,
                        }}
                      >
                        {session.title || 'New conversation'}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                        {timeLabel(session.updatedAt)}
                      </div>
                    </div>
                    <button
                      onClick={(e) => deleteSession(e, session._id)}
                      className="opacity-0 group-hover:opacity-100 flex-shrink-0 p-0.5 rounded transition-all hover:text-red-500 cursor-pointer"
                      style={{ color: 'var(--muted)' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </button>
              ))}

              {sessions.length === 0 && (
                <div className="text-center py-8 px-2">
                  <MessageSquare size={24} className="mx-auto mb-2" style={{ color: 'var(--muted)' }} />
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>No conversations yet.<br />Start by asking Aura anything!</p>
                </div>
              )}
            </div>
          </div>

          {/* Context info */}
          {latestAnalysisId && (
            <div className="mx-3 mb-4 p-3 rounded-xl flex-shrink-0" style={{ background: 'var(--lav-soft)', border: '1px solid rgba(139,92,246,.2)' }}>
              <div className="flex items-center gap-1.5 mb-1">
                <Sparkles size={11} style={{ color: 'var(--lav-deep)' }} />
                <span className="text-xs font-700" style={{ color: 'var(--lav-deep)', fontWeight: 700 }}>Context loaded</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Aura has your latest scan and skin data on hand.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Main Chat Area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <div className="flex-shrink-0 px-5 py-4 flex items-center justify-between" style={{ background: 'var(--bg-2)', borderBottom: '1px solid var(--line)' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(v => !v)}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-all cursor-pointer"
              style={{ color: 'var(--muted)' }}
              title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            >
              <ChevronRight size={16} style={{ transform: sidebarOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
            </button>
            <div className="w-9 h-9 rounded-full grid place-items-center" style={{ background: 'var(--lav)' }}>
              <Sparkles size={16} color="white" />
            </div>
            <div>
              <div className="font-700 text-sm" style={{ fontWeight: 700 }}>Aura</div>
              <div className="text-xs flex items-center gap-1.5" style={{ color: 'var(--muted)' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                AI skincare assistant · {latestAnalysisId ? 'Analysis context active' : 'No analysis context'}
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="flex-shrink-0 px-5 py-2 flex items-center gap-2 text-xs" style={{ background: 'var(--butter-soft)', color: '#6b4c00', borderBottom: '1px solid rgba(245,190,58,.2)' }}>
          <AlertCircle size={12} />
          Not medical advice. Consult a dermatologist for serious skin concerns.
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6" style={{ scrollBehavior: 'smooth' }}>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full grid place-items-center mx-auto mb-5" style={{ background: 'var(--lav-soft)' }}>
                  <Sparkles size={28} color="var(--lav-deep)" />
                </div>
                <h2 className="font-extrabold text-2xl mb-3" style={{ letterSpacing: '-.02em' }}>
                  Hi, I'm <span className="serif" style={{ color: 'var(--lav-deep)' }}>Aura</span>.
                </h2>
                <p className="text-sm mb-8" style={{ color: 'var(--muted)', maxWidth: 380, margin: '0 auto 32px' }}>
                  Your personal AI skincare assistant. Ask me anything about ingredients, routines, concerns, or your analysis results.
                </p>
                <div className="flex flex-col gap-2" style={{ maxWidth: 440, margin: '0 auto' }}>
                  {QUICK_QUESTIONS.map(q => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="text-left px-5 py-3 rounded-2xl text-sm font-600 transition-all hover:-translate-y-0.5 cursor-pointer"
                      style={{ fontWeight: 600, background: 'white', border: '1px solid var(--line)', color: 'var(--ink)' }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={msg._id || i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-3`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full grid place-items-center flex-shrink-0 mt-1" style={{ background: 'var(--lav)' }}>
                      <Sparkles size={14} color="white" />
                    </div>
                  )}
                  <div>
                    <div className={`chat-bubble ${msg.role}`} style={{ background: msg.role === 'user' ? 'var(--ink)' : 'white' }}>
                      {msg.content || (msg._streaming && (
                        <span className="flex gap-1.5 items-center">
                          <span className="loading-dot" style={{ width: 6, height: 6 }} />
                          <span className="loading-dot" style={{ width: 6, height: 6 }} />
                          <span className="loading-dot" style={{ width: 6, height: 6 }} />
                        </span>
                      ))}
                    </div>
                    <div className="text-xs mt-1 px-2" style={{ color: 'var(--muted)' }}>
                      {new Date(msg.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className="flex-shrink-0 px-6 pb-6 pt-4" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--line)' }}>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <div className="flex gap-3 items-end">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Aura anything about your skin…"
                  rows={1}
                  className="w-full px-5 py-3.5 rounded-2xl text-sm outline-none resize-none"
                  style={{ background: 'white', border: '1.5px solid var(--line)', color: 'var(--ink)', maxHeight: 120, overflow: 'auto', lineHeight: 1.6, fontFamily: 'Manrope, sans-serif' }}
                  onFocus={e => e.target.style.borderColor = 'var(--lav)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
              </div>
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="w-12 h-12 rounded-2xl grid place-items-center flex-shrink-0 transition-all disabled:opacity-40 cursor-pointer"
                style={{ background: input.trim() ? 'var(--lav)' : 'var(--lav-soft)', color: input.trim() ? 'white' : 'var(--lav-deep)' }}
              >
                <Send size={17} />
              </button>
            </div>
            <p className="text-xs mt-2 text-center" style={{ color: 'var(--muted)' }}>
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
