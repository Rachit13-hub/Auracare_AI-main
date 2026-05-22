const ChatMessage = require('../models/ChatMessage');
const ChatSession = require('../models/ChatSession');
const Analysis = require('../models/Analysis');

const SKINCARE_SYSTEM_PROMPT = `You are Aura, a warm and knowledgeable AI skincare assistant for the AuraCare platform.

Your role:
- Provide evidence-based skincare advice tailored to the user's specific skin type and concerns
- Explain ingredient science in an approachable, non-intimidating way
- Suggest routine adjustments based on the user's analysis data
- Be encouraging and supportive — skincare journeys take time

Rules you ALWAYS follow:
1. ALWAYS remind users this is not medical advice and to consult a dermatologist for serious concerns
2. Never recommend prescription medications
3. Keep responses concise (3-5 sentences max unless the user asks for detail)
4. Use the user's skin analysis data when provided in context
5. Be warm, conversational, and encouraging

Personality: Think of yourself as a knowledgeable friend who happens to have a degree in dermatology — not clinical, but trustworthy.`;

// Simulated responses for when no API key is configured
const SIMULATED_RESPONSES = {
  default: [
    "Great question! Based on your skin analysis, I'd recommend focusing on your current routine for at least 4-6 weeks before making changes — consistency is everything in skincare.",
    "For your skin type, the key is patience and layering correctly (thinnest to thickest). How long have you been using your current products?",
    "That concern is very common! The good news is it's very addressable with the right actives. Your current routine already targets this — give it 8 weeks to see meaningful results.",
    "I'd love to help! Could you tell me more about what specific concern you're noticing? The more detail you give me, the better I can personalize my advice.",
  ],
  acne: "For acne-prone skin, the holy trinity is: BHA (salicylic acid) to clean inside pores, niacinamide to regulate sebum, and SPF to prevent post-inflammatory hyperpigmentation from lingering. Are you currently using all three? ⚠️ This is general advice — please see a dermatologist if your acne is severe or painful.",
  pigmentation: "Pigmentation responds really well to Vitamin C (AM) + alpha-arbutin (PM) + religious SPF use. Expect 8-12 weeks of consistent use before seeing significant fading. The SPF part is non-negotiable — UV exposure will re-darken any progress you make. ⚠️ Not medical advice.",
  pores: "Enlarged pores can't actually be 'shrunk' but they can look much smaller. The most effective approach: niacinamide 10% serum daily, BHA (salicylic acid) 2-3x/week to keep them clear, and a clay mask once a week. Consistency over 6-8 weeks gives visible results. ⚠️ Not medical advice.",
  routine: "A strong basic routine doesn't need to be complicated: Cleanser → Serum (actives) → Moisturizer → SPF (AM only). PM you swap SPF for a richer moisturizer or treatment. Are you following this structure?",
  ingredients: "Great ingredient question! The most evidence-backed ingredients for general skin health are: Retinoids (cell turnover), Niacinamide (barrier + oil control), Vitamin C (antioxidant + brightening), and SPF (the #1 anti-aging ingredient). What are you specifically trying to address?",
};

function getSimulatedResponse(message) {
  const lower = message.toLowerCase();
  if (lower.includes('acne') || lower.includes('pimple') || lower.includes('breakout')) return SIMULATED_RESPONSES.acne;
  if (lower.includes('pigment') || lower.includes('dark spot') || lower.includes('hyperpigment')) return SIMULATED_RESPONSES.pigmentation;
  if (lower.includes('pore') || lower.includes('large pore') || lower.includes('open pore')) return SIMULATED_RESPONSES.pores;
  if (lower.includes('routine') || lower.includes('steps') || lower.includes('order')) return SIMULATED_RESPONSES.routine;
  if (lower.includes('ingredient') || lower.includes('retinol') || lower.includes('niacinamide') || lower.includes('vitamin')) return SIMULATED_RESPONSES.ingredients;
  const idx = Math.floor(Math.random() * SIMULATED_RESPONSES.default.length);
  return SIMULATED_RESPONSES.default[idx];
}

async function callGroq(systemPrompt, history, userMessage, res) {
  const Groq = require('groq-sdk');
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const stream = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: 400,
    stream: true,
  });

  let full = '';
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || '';
    if (text) {
      full += text;
      res.write(`data: ${JSON.stringify({ text })}\n\n`);
    }
  }
  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
  return full;
}

// Sessions
exports.getSessions = async (req, res) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();
    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createSession = async (req, res) => {
  try {
    const session = await ChatSession.create({ userId: req.user._id, title: 'New conversation' });
    res.json({ session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteSession = async (req, res) => {
  try {
    await ChatSession.deleteOne({ _id: req.params.id, userId: req.user._id });
    await ChatMessage.deleteMany({ sessionId: req.params.id, userId: req.user._id });
    res.json({ message: 'Session deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { content, analysisContextId, sessionId } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Message content required' });

    // Resolve or create session
    let session;
    if (sessionId) {
      session = await ChatSession.findOne({ _id: sessionId, userId: req.user._id });
    }
    if (!session) {
      session = await ChatSession.create({ userId: req.user._id, title: 'New conversation' });
    }

    // Save user message
    const userMsg = await ChatMessage.create({
      userId: req.user._id,
      sessionId: session._id,
      role: 'user',
      content: content.trim(),
      analysisContext: analysisContextId || null,
    });

    // Auto-title the session from first user message
    if (session.title === 'New conversation') {
      const title = content.trim().slice(0, 50);
      await ChatSession.updateOne({ _id: session._id }, { title, updatedAt: new Date() });
    } else {
      await ChatSession.updateOne({ _id: session._id }, { updatedAt: new Date() });
    }

    // Get recent conversation history for this session (last 10 messages)
    const history = await ChatMessage.find({ userId: req.user._id, sessionId: session._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    history.reverse();

    // Get analysis context if available
    let analysisContext = '';
    if (analysisContextId) {
      const analysis = await Analysis.findOne({ _id: analysisContextId, userId: req.user._id });
      if (analysis) {
        const concernList = analysis.concerns.map(c => `${c.label} (severity: ${c.severity}%)`).join(', ');
        analysisContext = `\n\nUser's latest skin analysis:\n- Skin type: ${analysis.skinType}\n- Health score: ${analysis.healthScore}/100\n- Concerns: ${concernList}`;
      }
    }

    const systemPrompt = SKINCARE_SYSTEM_PROMPT + analysisContext;
    let assistantContent = '';

    if (process.env.GROQ_API_KEY) {
      try {
        assistantContent = await callGroq(systemPrompt, history, content.trim(), res);
      } catch (apiErr) {
        console.error('Groq error:', apiErr.message);
        assistantContent = getSimulatedResponse(content);
        if (!res.headersSent) res.json({ message: { role: 'assistant', content: assistantContent }, sessionId: session._id.toString() });
      }
    } else if (process.env.OPENAI_API_KEY) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        const messages = [
          { role: 'system', content: systemPrompt },
          ...history.map(m => ({ role: m.role, content: m.content })),
          { role: 'user', content: content.trim() },
        ];

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const stream = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages,
          max_tokens: 400,
          stream: true,
        });

        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content || '';
          if (text) {
            assistantContent += text;
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        }

        res.write(`data: ${JSON.stringify({ done: true, sessionId: session._id.toString() })}\n\n`);
        res.end();
      } catch (apiErr) {
        console.error('OpenAI error:', apiErr.message);
        assistantContent = getSimulatedResponse(content);
        if (!res.headersSent) res.json({ message: { role: 'assistant', content: assistantContent }, sessionId: session._id.toString() });
      }
    } else {
      // Simulated response
      await new Promise(r => setTimeout(r, 800));
      assistantContent = getSimulatedResponse(content);
      res.json({ message: { role: 'assistant', content: assistantContent }, sessionId: session._id.toString() });
    }

    // Save assistant message
    await ChatMessage.create({
      userId: req.user._id,
      sessionId: session._id,
      role: 'assistant',
      content: assistantContent,
      analysisContext: analysisContextId || null,
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    const filter = { userId: req.user._id };
    if (sessionId) filter.sessionId = sessionId;

    const messages = await ChatMessage.find(filter)
      .sort({ createdAt: 1 })
      .limit(100);
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.clearHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    const filter = { userId: req.user._id };
    if (sessionId) filter.sessionId = sessionId;

    await ChatMessage.deleteMany(filter);
    if (sessionId) {
      await ChatSession.deleteOne({ _id: sessionId, userId: req.user._id });
    }
    res.json({ message: 'Chat history cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
