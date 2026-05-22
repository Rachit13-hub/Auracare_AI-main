const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getCalendar, checkIn, getStats, getToday } = require('../controllers/trackingController');

router.get('/calendar', protect, getCalendar);
router.post('/checkin', protect, checkIn);
router.get('/stats', protect, getStats);
router.get('/today', protect, getToday);

module.exports = router;
