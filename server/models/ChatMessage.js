const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession' },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  analysisContext: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis' },
  tokens: { type: Number },
}, { timestamps: true });

chatMessageSchema.index({ userId: 1, sessionId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
