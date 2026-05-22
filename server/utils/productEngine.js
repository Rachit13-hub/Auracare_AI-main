/**
 * Product Recommendation Engine
 * Scores and ranks products based on skin type + concern match
 */

function calculateMatchScore(product, skinType, concerns = [], preferences = {}) {
  let score = 0;

  // Skin type match (40 points)
  if (product.skinTypes.includes(skinType) || product.skinTypes.includes('all')) {
    score += 40;
  } else if (product.skinTypes.length === 0) {
    score += 20;
  }

  // Concern match (up to 35 points)
  const concernMatches = concerns.filter(c => product.targets.includes(c));
  score += Math.min(35, concernMatches.length * 18);

  // Preference matches (up to 15 points)
  if (preferences.isVegan && product.isVegan) score += 5;
  if (preferences.isCrueltyFree && product.isCrueltyFree) score += 5;
  if (preferences.isFragranceFree && product.isFragranceFree) score += 5;

  // Rating bonus (up to 10 points)
  if (product.rating) score += Math.min(10, (product.rating - 3) * 5);

  return Math.min(100, Math.round(score));
}

function filterProducts(products, { skinType, concerns, preferences, category, limit = 3 }) {
  let filtered = products;

  // Budget filter
  if (preferences?.budget) {
    filtered = filtered.filter(p => p.priceRange === preferences.budget);
    if (filtered.length < 3) {
      // Relax to include mid-range as fallback
      filtered = products.filter(p => ['budget', 'mid-range'].includes(p.priceRange));
    }
  }

  // Vegan filter
  if (preferences?.isVegan) filtered = filtered.filter(p => p.isVegan);
  if (preferences?.isCrueltyFree) filtered = filtered.filter(p => p.isCrueltyFree);
  if (preferences?.isFragranceFree) filtered = filtered.filter(p => p.isFragranceFree);

  // Category filter
  if (category) filtered = filtered.filter(p => p.category === category);

  // Score and sort
  const scored = filtered
    .map(p => ({ ...p.toObject?.() || p, matchScore: calculateMatchScore(p, skinType, concerns, preferences) }))
    .sort((a, b) => b.matchScore - a.matchScore);

  return scored.slice(0, limit);
}

function getRecommendationsByRoutineStep(products, routineSteps, skinType, concerns, preferences) {
  const categoryMap = {
    'Cleanser': 'cleanser',
    'Toner': 'toner',
    'Serum': 'serum',
    'Serum (2)': 'serum',
    'Treatment': 'serum',
    'Treatment (2)': 'serum',
    'Moisturizer': 'moisturizer',
    'SPF': 'spf',
    'Eye Cream': 'eye-cream',
  };

  const recommendations = {};

  for (const step of routineSteps) {
    const category = categoryMap[step.category];
    if (!category) continue;

    const picks = filterProducts(products, { skinType, concerns, preferences, category, limit: 3 });
    if (picks.length > 0) {
      recommendations[step.category] = picks;
    }
  }

  return recommendations;
}

module.exports = { calculateMatchScore, filterProducts, getRecommendationsByRoutineStep };
