const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const { userValidation, validate } = require('../middlewares/validator');
const { authLimiter } = require('../middlewares/rateLimiter');

// Public routes
router.post('/register', authLimiter, userValidation.register, validate, authController.register);
router.post('/login', authLimiter, userValidation.login, validate, authController.login);
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/request-password-reset', authLimiter, authController.requestPasswordReset);
router.post('/reset-password', authLimiter, authController.resetPassword);
router.post('/refresh-token', authController.refreshToken);

// Protected routes
router.post('/enable-2fa', authenticate, authController.enable2FA);
router.post('/verify-2fa', authenticate, authController.verify2FA);
router.post('/disable-2fa', authenticate, authController.disable2FA);

module.exports = router;
