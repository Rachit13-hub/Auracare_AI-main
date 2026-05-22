const mongoose = require('mongoose');

const concernSchema = new mongoose.Schema({
  name:        String,
  label:       String,
  severity:    Number,
  confidence:  Number,
  regions:     [{ cx: Number, cy: Number, r: Number }],
  description: String,
  color:       String,
}, { _id: false });

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  imageUrl: { type: String },
  imagePublicId: { type: String },
  skinType: {
    type: String,
    enum: ['oily', 'dry', 'combination', 'normal', 'sensitive'],
    required: true,
  },
  skinTypeConfidence: { type: Number, min: 0, max: 100 },
  fitzpatrickScale: { type: Number, min: 1, max: 6 },
  concerns: [concernSchema],
  healthScore: { type: Number, min: 0, max: 100 },
  metadata: {
    imageQuality: { type: String, enum: ['excellent', 'good', 'fair', 'poor'] },
    lightingScore: { type: Number },
    faceDetected: { type: Boolean },
    processingTime: { type: Number },
  },
  routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Routine' },
}, { timestamps: true });

analysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
