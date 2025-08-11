const express = require('express');
const router = express.Router();
const { signup, signin, forgotPassword, resetPassword, updateProfile, changePassword, logout } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

// Sign up
router.post('/signup', signup);
// Sign in
router.post('/signin', signin);
// Forgot password
router.post('/forgot-password', forgotPassword);
// Reset password
router.post('/reset-password', resetPassword);
// Update profile (protected)
router.put('/profile', authenticate, updateProfile);
// Change password (protected)
router.put('/change-password', authenticate, changePassword);
// Logout
router.post('/logout', authenticate, logout);

module.exports = router;