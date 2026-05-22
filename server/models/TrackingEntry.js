const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  amCompleted: { type: Boolean, default: false },
  pmCompleted: { type: Boolean, default: false },
  amSteps: [{ stepName: String, completed: Boolean }],
  pmSteps: [{ stepName: String, completed: Boolean }],
  mood: { type: String, enum: ['great', 'good', 'okay', 'bad', ''] },
  notes: { type: String },
  skinFeeling: { type: String, enum: ['glowing', 'normal', 'dry', 'oily', 'irritated', ''] },
}, { timestamps: true });

trackingSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('TrackingEntry', trackingSchema);
