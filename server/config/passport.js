const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `${process.env.SERVER_URL || 'http://localhost:5000'}/api/auth/google/callback`,
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value;
    if (!email) return done(new Error('No email from Google'), null);

    let user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] });

    if (user) {
      if (!user.googleId) {
        user.googleId = profile.id;
        user.authProvider = 'google';
        if (!user.avatar) user.avatar = profile.photos?.[0]?.value;
        await user.save();
      }
      return done(null, user);
    }

    user = await User.create({
      email,
      name: profile.displayName,
      googleId: profile.id,
      authProvider: 'google',
      avatar: profile.photos?.[0]?.value,
    });

    done(null, user);
  } catch (err) {
    done(err, null);
  }
}));

module.exports = passport;
