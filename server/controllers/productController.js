const Product = require('../models/Product');
const Analysis = require('../models/Analysis');
const Routine = require('../models/Routine');
const { getRecommendationsByRoutineStep, calculateMatchScore } = require('../utils/productEngine');

exports.listProducts = async (req, res) => {
  try {
    const { category, skinType, target, priceRange, vegan, crueltyFree, fragranceFree, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (category) query.category = category;
    if (skinType) query.skinTypes = { $in: [skinType, 'all'] };
    if (target) query.targets = target;
    if (priceRange) query.priceRange = priceRange;
    if (vegan === 'true') query.isVegan = true;
    if (crueltyFree === 'true') query.isCrueltyFree = true;
    if (fragranceFree === 'true') query.isFragranceFree = true;
    if (search) query.$text = { $search: search };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(query).sort({ rating: -1 }).skip(skip).limit(parseInt(limit)),
      Product.countDocuments(query),
    ]);

    res.json({ products, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { analysisId } = req.params;
    const analysis = await Analysis.findOne({ _id: analysisId, userId: req.user._id });
    if (!analysis) return res.status(404).json({ message: 'Analysis not found' });

    const routine = await Routine.findOne({ analysisId: analysis._id });
    const allProducts = await Product.find({});
    const concerns = analysis.concerns.map(c => c.name);
    const preferences = req.user.preferences || {};

    let recommendations = {};

    if (routine) {
      const allSteps = [...routine.amRoutine, ...routine.pmRoutine];
      recommendations = getRecommendationsByRoutineStep(allProducts, allSteps, analysis.skinType, concerns, preferences);
    } else {
      // Fallback: top picks per category
      const categories = ['cleanser', 'serum', 'moisturizer', 'spf'];
      for (const cat of categories) {
        const products = allProducts.filter(p => p.category === cat);
        const scored = products
          .map(p => ({ ...p.toObject(), matchScore: calculateMatchScore(p, analysis.skinType, concerns, preferences) }))
          .sort((a, b) => b.matchScore - a.matchScore)
          .slice(0, 3);
        if (scored.length) recommendations[cat] = scored;
      }
    }

    res.json({ recommendations, skinType: analysis.skinType, concerns });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
