const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  category: {
    type: String,
    enum: ['cleanser', 'toner', 'serum', 'moisturizer', 'spf', 'eye-cream', 'treatment', 'mask', 'exfoliant', 'oil'],
    required: true,
  },
  imageUrl: { type: String },
  price: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  priceRange: { type: String, enum: ['budget', 'mid-range', 'premium'] },
  keyIngredients: [{ type: String, lowercase: true }],
  avoidFor: [{ type: String }],
  skinTypes: [{ type: String, enum: ['oily', 'dry', 'combination', 'normal', 'sensitive', 'all'] }],
  targets: [{ type: String }],
  isVegan: { type: Boolean, default: false },
  isCrueltyFree: { type: Boolean, default: false },
  isFragranceFree: { type: Boolean, default: false },
  isParabenFree: { type: Boolean, default: false },
  rating: { type: Number, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  purchaseUrl: { type: String },
  description: { type: String },
  howToUse: { type: String },
  timeOfDay: { type: String, enum: ['am', 'pm', 'both'] },
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true });

productSchema.index({ category: 1 });
productSchema.index({ skinTypes: 1 });
productSchema.index({ targets: 1 });
productSchema.index({ priceRange: 1 });

module.exports = mongoose.model('Product', productSchema);
