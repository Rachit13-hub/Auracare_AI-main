const router = require('express').Router();
const passport = require('passport');
const { protect } = require('../middleware/auth');
const { register, login, refresh, getMe, updateProfile, logout, googleCallback } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/logout', protect, logout);

router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:5173'}/auth?error=oauth_failed` }),
  googleCallback
);

module.exports = router;
