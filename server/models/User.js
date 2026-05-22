const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String },
  name: { type: String, trim: true },
  age: { type: Number, min: 13, max: 120 },
  gender: { type: String, enum: ['female', 'male', 'non-binary', 'prefer-not-to-say', ''] },
  authProvider: { type: String, enum: ['email', 'google'], default: 'email' },
  googleId: { type: String },
  avatar: { type: String },
  preferences: {
    budget: { type: String, enum: ['budget', 'mid-range', 'premium'], default: 'mid-range' },
    isVegan: { type: Boolean, default: false },
    isCrueltyFree: { type: Boolean, default: false },
    isFragranceFree: { type: Boolean, default: false },
    sensitivities: [{ type: String }],
    notifications: { type: Boolean, default: true },
  },
  refreshToken: { type: String },
}, { timestamps: true });

userSchema.methods.comparePassword = async function (password) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.pre('save', async function (next) {
  if (this.isModified('passwordHash') && this.passwordHash && !this.passwordHash.startsWith('$2')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
  next();
});

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.refreshToken;
    return ret;
  }
});

module.exports = mongoose.model('User', userSchema);
