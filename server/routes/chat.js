const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { sendMessage, getHistory, clearHistory, getSessions, createSession, deleteSession } = require('../controllers/chatController');

router.get('/sessions', protect, getSessions);
router.post('/sessions', protect, createSession);
router.delete('/sessions/:id', protect, deleteSession);
router.post('/message', protect, sendMessage);
router.get('/history', protect, getHistory);
router.delete('/history', protect, clearHistory);

module.exports = router;
