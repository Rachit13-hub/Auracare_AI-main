const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  order: Number,
  category: String,
  name: String,
  keyIngredients: [String],
  avoidIngredients: [String],
  instructions: String,
  why: String,
  duration: String,
  completed: { type: Boolean, default: false },
}, { _id: false });

const weeklyTreatmentSchema = new mongoose.Schema({
  name: String,
  frequency: String,
  ingredients: [String],
  instructions: String,
}, { _id: false });

const routineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  analysisId: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis' },
  skinType: String,
  concerns: [String],
  amRoutine: [stepSchema],
  pmRoutine: [stepSchema],
  weeklyTreatments: [weeklyTreatmentSchema],
  notes: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

routineSchema.index({ userId: 1, isActive: 1 });

module.exports = mongoose.model('Routine', routineSchema);
