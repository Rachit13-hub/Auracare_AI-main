const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getLatest, generate, update, getHistory } = require('../controllers/routineController');

router.get('/latest', protect, getLatest);
router.post('/generate', protect, generate);
router.get('/history', protect, getHistory);
router.put('/:id', protect, update);

module.exports = router;
