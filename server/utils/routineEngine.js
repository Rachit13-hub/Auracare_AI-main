/**
 * Rule-based Skincare Routine Generator
 * Maps skin type + concerns → evidence-based AM/PM routines
 * Layer 1: Rule Engine (this file)
 * Layer 2: LLM Personalization (can be added via API call)
 */

// Knowledge base: skin type → base ingredient preferences
const SKIN_TYPE_BASES = {
  oily: {
    cleanser: { name: 'Salicylic acid gel cleanser', ingredients: ['2% salicylic acid', 'niacinamide', 'tea tree'], why: 'BHA dissolves sebum plugs and clears pores without stripping.' },
    toner: { name: 'BHA toning lotion', ingredients: ['salicylic acid', 'witch hazel', 'zinc'], why: 'Removes residual oil and tightens the look of pores.' },
    moisturizer: { name: 'Oil-free gel moisturizer', ingredients: ['hyaluronic acid', 'niacinamide', 'aloe vera'], why: 'Hydrates without adding oil or occluding pores.' },
    spf: { name: 'Matte SPF 50 PA++++', ingredients: ['zinc oxide', 'niacinamide'], why: 'Mineral SPF controls shine while blocking UV.' },
  },
  dry: {
    cleanser: { name: 'Creamy hydrating cleanser', ingredients: ['ceramides', 'glycerin', 'squalane'], why: 'Cleans without disrupting the moisture barrier.' },
    toner: { name: 'Hydrating essence', ingredients: ['hyaluronic acid', 'beta-glucan', 'panthenol'], why: 'Plumps and preps skin to absorb subsequent products.' },
    moisturizer: { name: 'Rich barrier cream', ingredients: ['shea butter', 'ceramides', 'fatty acids'], why: 'Seals moisture and repairs the lipid barrier overnight.' },
    spf: { name: 'Tinted SPF 50 with moisturizing finish', ingredients: ['titanium dioxide', 'glycerin', 'vitamin E'], why: 'Protects while adding a hydrating layer.' },
  },
  combination: {
    cleanser: { name: 'Balancing gel cleanser', ingredients: ['centella asiatica', 'amino acids', 'niacinamide'], why: 'Removes T-zone excess without drying cheeks.' },
    toner: { name: 'Balancing toner', ingredients: ['niacinamide', 'green tea', 'hyaluronic acid'], why: 'Regulates sebum in oily zones while hydrating dry areas.' },
    moisturizer: { name: 'Lightweight gel-cream', ingredients: ['hyaluronic acid', 'ceramides', 'aloe'], why: 'Balances hydration across zones.' },
    spf: { name: 'Fluid SPF 50 PA++++', ingredients: ['avobenzone', 'niacinamide'], why: 'Lightweight protection without exacerbating T-zone shine.' },
  },
  normal: {
    cleanser: { name: 'Gentle amino-acid cleanser', ingredients: ['amino acids', 'aloe vera', 'glycerin'], why: 'Maintains your healthy baseline without disruption.' },
    toner: { name: 'Antioxidant toner', ingredients: ['niacinamide', 'vitamin C derivative', 'green tea'], why: 'Brightens and protects your well-balanced skin.' },
    moisturizer: { name: 'Daily moisturizer with peptides', ingredients: ['peptides', 'hyaluronic acid', 'vitamin E'], why: 'Maintains skin health and prevents early aging.' },
    spf: { name: 'SPF 50 PA++++', ingredients: ['chemical filters', 'vitamin C', 'vitamin E'], why: 'Preventative protection to keep skin healthy.' },
  },
  sensitive: {
    cleanser: { name: 'Fragrance-free micellar gel', ingredients: ['centella asiatica', 'glycerin', 'panthenol'], why: 'Minimal-ingredient formula avoids triggering sensitivity.' },
    toner: { name: 'Calming essence', ingredients: ['centella asiatica', 'allantoin', 'beta-glucan'], why: 'Soothes redness and strengthens the barrier.' },
    moisturizer: { name: 'Barrier repair cream', ingredients: ['ceramides', 'fatty acids', 'cholesterol'], why: 'Restores the skin\'s natural barrier to reduce reactivity.' },
    spf: { name: 'Mineral SPF 50 (zinc oxide only)', ingredients: ['zinc oxide', 'squalane', 'centella'], why: 'Mineral filters are far gentler than chemical ones.' },
  },
};

// Concern-specific serums (AM and PM)
const CONCERN_SERUMS = {
  acne: {
    am: { name: 'Niacinamide 10% serum', ingredients: ['10% niacinamide', 'zinc PCA'], why: 'Regulates sebum, fades post-acne marks, reduces pore appearance.', avoid: ['vitamin C (same time)'] },
    pm: { name: '2% BHA leave-on', ingredients: ['2% salicylic acid', 'green tea'], why: 'Exfoliates inside pores while you sleep, preventing future breakouts.', avoid: ['retinol (same night)'] },
  },
  pigmentation: {
    am: { name: '15% Vitamin C serum (L-ascorbic acid)', ingredients: ['15% L-ascorbic acid', 'ferulic acid', 'vitamin E'], why: 'Inhibits melanin production and neutralizes free radicals.', avoid: ['niacinamide (can reduce efficacy)'] },
    pm: { name: 'Alpha-arbutin 2% + kojic acid', ingredients: ['alpha-arbutin', 'kojic acid', 'azelaic acid'], why: 'Dual mechanism to fade existing spots while preventing new ones.', avoid: [] },
  },
  redness: {
    am: { name: 'Azelaic acid 10% serum', ingredients: ['10% azelaic acid', 'centella asiatica'], why: 'Calms redness, kills bacteria, and fades rosacea markers.', avoid: [] },
    pm: { name: 'Centella asiatica + niacinamide serum', ingredients: ['centella asiatica extract', 'madecassoside', 'niacinamide'], why: 'Powerful anti-inflammatory duo to calm reactive skin overnight.', avoid: [] },
  },
  wrinkles: {
    am: { name: 'Peptide complex serum', ingredients: ['matrixyl 3000', 'argireline', 'hyaluronic acid'], why: 'Signals collagen synthesis without irritation — safe for AM use.', avoid: [] },
    pm: { name: 'Retinaldehyde 0.05%', ingredients: ['retinaldehyde', 'squalane', 'ceramides'], why: 'Most effective retinoid with minimal irritation. Increases cell turnover.', avoid: ['AHAs (same night)', 'Vitamin C (same night)'] },
  },
  pores: {
    am: { name: 'Niacinamide 10% + zinc', ingredients: ['10% niacinamide', 'zinc PCA'], why: 'The gold standard for pore minimizing — regulates sebum, tightens appearance.', avoid: [] },
    pm: { name: '2% BHA toner', ingredients: ['2% salicylic acid', 'green tea extract'], why: 'Dissolves oil inside pores to prevent stretching.', avoid: [] },
  },
};

// PM cleansers (double cleanse)
const PM_CLEANSERS = {
  oily: { name: 'Micellar water or foam cleanser', ingredients: ['surfactants', 'niacinamide'], why: 'Removes sunscreen and sebum buildup from the day.' },
  dry: { name: 'Cleansing balm → gentle cream cleanser', ingredients: ['squalane', 'ceramides'], why: 'Double cleanse without stripping — balm removes makeup, cream refreshes.' },
  combination: { name: 'Oil cleanser → gel cleanser', ingredients: ['jojoba oil', 'salicylic acid'], why: 'Dissolves sunscreen first, then removes impurities.' },
  normal: { name: 'Oil cleanser → gentle foam', ingredients: ['argan oil', 'amino acids'], why: 'Thorough double cleanse that leaves no residue.' },
  sensitive: { name: 'Fragrance-free micellar water', ingredients: ['micelles', 'glycerin'], why: 'Single gentle step to avoid over-cleansing reactive skin.' },
};

// Weekly treatments by concern
const WEEKLY_TREATMENTS = {
  oily: [{ name: 'Clay mask', frequency: '2x per week', ingredients: ['kaolin clay', 'salicylic acid'], instructions: 'Apply to T-zone for 10-15 minutes, rinse with lukewarm water.' }],
  dry: [{ name: 'Overnight hydration mask', frequency: '2x per week', ingredients: ['hyaluronic acid', 'ceramides', 'shea butter'], instructions: 'Apply as the final PM step and leave overnight for intense hydration.' }],
  combination: [{ name: 'Enzyme exfoliant mask', frequency: '1-2x per week', ingredients: ['papain enzyme', 'hyaluronic acid'], instructions: 'Apply for 10 minutes then rinse. Follow with hydrating toner.' }],
  normal: [{ name: 'Brightening vitamin C mask', frequency: '1x per week', ingredients: ['vitamin C', 'turmeric', 'AHA'], instructions: 'Apply for 15 minutes. Always follow with SPF the next day.' }],
  sensitive: [{ name: 'Calming sheet mask', frequency: '1-2x per week', ingredients: ['centella', 'aloe', 'allantoin'], instructions: 'Apply for 20 minutes. Pat in remaining essence — do not rinse.' }],
};

// Conflict checker
function checkIngredientConflicts(amSerums, pmSerums) {
  const conflicts = [];
  const conflictPairs = [
    ['retinol', 'aha'], ['retinol', 'bha'], ['vitamin c', 'niacinamide (high dose)'],
    ['benzoyl peroxide', 'retinol'], ['aha', 'bha (same step)'],
  ];
  // Simple conflict check (can be enhanced)
  return conflicts;
}

/**
 * Generate complete AM/PM routine
 * @param {string} skinType
 * @param {Array} concerns - array of concern names
 * @param {Object} preferences - user budget/preference filters
 */
function generateRoutine(skinType, concerns = [], preferences = {}) {
  const base = SKIN_TYPE_BASES[skinType] || SKIN_TYPE_BASES.normal;
  const primaryConcern = concerns[0];
  const secondaryConcern = concerns[1];

  const amRoutine = [];
  const pmRoutine = [];

  // AM: Step 1 — Cleanser
  amRoutine.push({ order: 1, category: 'Cleanser', ...base.cleanser, duration: '60 seconds', instructions: `Wet face. Apply a pea-sized amount, massage for 60 seconds in circular motions. Rinse with lukewarm water.` });

  // AM: Step 2 — Primary concern serum
  if (primaryConcern && CONCERN_SERUMS[primaryConcern]?.am) {
    amRoutine.push({ order: 2, category: 'Serum', ...CONCERN_SERUMS[primaryConcern].am, duration: 'Apply & wait 30s', instructions: `Apply 3-4 drops to clean skin. Gently press in — do not rub. Wait 30 seconds before next step.` });
  }

  // AM: Step 3 — Secondary concern serum (if different)
  if (secondaryConcern && CONCERN_SERUMS[secondaryConcern]?.am && secondaryConcern !== primaryConcern) {
    amRoutine.push({ order: 3, category: 'Serum (2)', ...CONCERN_SERUMS[secondaryConcern].am, duration: 'Apply & wait 30s', instructions: `Apply 2-3 drops. Layer on top of previous serum, wait 30 seconds.` });
  }

  // AM: Moisturizer
  amRoutine.push({ order: amRoutine.length + 1, category: 'Moisturizer', ...base.moisturizer, duration: 'Apply & absorb 1min', instructions: `Apply a pea-sized amount evenly across the face. Wait 1 minute before applying SPF.` });

  // AM: SPF (always last)
  amRoutine.push({ order: amRoutine.length + 1, category: 'SPF', ...base.spf, duration: 'Apply generously', instructions: `Apply ¼ teaspoon (about 2 finger lengths) to face and neck. Reapply every 2 hours outdoors.` });

  // PM: Step 1 — Cleanser (double cleanse)
  const pmCleanser = PM_CLEANSERS[skinType] || PM_CLEANSERS.normal;
  pmRoutine.push({ order: 1, category: 'Cleanser', ...pmCleanser, duration: '90 seconds', instructions: `Start with oil/balm to remove sunscreen, then follow with your regular cleanser. Rinse thoroughly.` });

  // PM: Step 2 — Toner (optional but recommended)
  if (base.toner) {
    pmRoutine.push({ order: 2, category: 'Toner', ...base.toner, duration: 'Pat in', instructions: `Apply to a cotton pad or hands. Pat gently into skin while still slightly damp.` });
  }

  // PM: Primary concern treatment
  if (primaryConcern && CONCERN_SERUMS[primaryConcern]?.pm) {
    pmRoutine.push({ order: pmRoutine.length + 1, category: 'Treatment', ...CONCERN_SERUMS[primaryConcern].pm, duration: 'Apply & absorb', instructions: `Apply to clean, dry skin. Start 2x/week if this is a new actives formula, building to nightly over 4 weeks.` });
  }

  // PM: Secondary concern treatment
  if (secondaryConcern && CONCERN_SERUMS[secondaryConcern]?.pm && secondaryConcern !== primaryConcern) {
    pmRoutine.push({ order: pmRoutine.length + 1, category: 'Treatment (2)', ...CONCERN_SERUMS[secondaryConcern].pm, duration: 'Apply & absorb', instructions: `Apply after primary treatment. Alternate nights if you notice irritation.` });
  }

  // PM: Moisturizer / Barrier cream
  const pmMoisturizer = { ...base.moisturizer, name: skinType === 'dry' ? 'Overnight barrier cream' : base.moisturizer.name };
  pmRoutine.push({ order: pmRoutine.length + 1, category: 'Moisturizer', ...pmMoisturizer, duration: 'Apply & sleep', instructions: `Apply generously as the final step. Can mix a drop of face oil for extra nourishment on dry nights.` });

  const weeklyTreatments = WEEKLY_TREATMENTS[skinType] || [];

  return {
    skinType,
    concerns,
    amRoutine,
    pmRoutine,
    weeklyTreatments,
    notes: `Your ${skinType} skin routine focuses on ${concerns.slice(0, 2).join(' and ')} correction. Introduce one new active at a time and always wear SPF 50.`,
  };
}

module.exports = { generateRoutine };
