const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { listProducts, getProduct, getRecommendations } = require('../controllers/productController');

router.get('/', listProducts);
router.get('/recommendations/:analysisId', protect, getRecommendations);
router.get('/:id', getProduct);

module.exports = router;
