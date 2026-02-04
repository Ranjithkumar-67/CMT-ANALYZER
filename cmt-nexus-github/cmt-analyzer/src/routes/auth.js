const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const validator = require('../utils/validator');

// Login endpoint
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    const usernameValidation = validator.validateUsername(username);
    if (!usernameValidation.valid) {
      return res.status(400).json({
        success: false,
        message: usernameValidation.message
      });
    }

    const passwordValidation = validator.validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        message: passwordValidation.message
      });
    }

    // Authenticate user
    const result = authService.authenticate(username, password);

    if (result.success) {
      // Create session
      authService.createSession(req, result.user);

      return res.json({
        success: true,
        message: 'Login successful',
        user: result.user
      });
    } else {
      return res.status(401).json(result);
    }

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    await authService.destroySession(req);
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
});

// Get current session
router.get('/session', (req, res) => {
  if (authService.validateSession(req.session)) {
    res.json({
      success: true,
      authenticated: true,
      user: req.session.user
    });
  } else {
    res.json({
      success: true,
      authenticated: false
    });
  }
});

// Middleware to protect routes
const requireAuth = (req, res, next) => {
  if (authService.validateSession(req.session)) {
    next();
  } else {
    res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }
};

module.exports = router;
module.exports.requireAuth = requireAuth;
