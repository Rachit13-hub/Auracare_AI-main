const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { uploadAndAnalyze, getAnalysis, getHistory, deleteAnalysis, getProgressData } = require('../controllers/analysisController');

router.post('/upload', protect, upload.single('image'), uploadAndAnalyze);
router.get('/history', protect, getHistory);
router.get('/progress', protect, getProgressData);
router.get('/:id', protect, getAnalysis);
router.delete('/:id', protect, deleteAnalysis);

module.exports = router;
