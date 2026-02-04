// Sample JavaScript file - AFTER version
// This file contains modified comments for testing

/**
 * User Authentication Module
 * Handles user login, logout, session management, and password reset
 * Updated: 2024-01-15
 */

// Import required modules
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const validator = require('validator');

// Configuration constants
const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = '24h'; // Token expiration time

/**
 * Authenticates a user with username and password
 * @param {string} username - The username (must be valid email or alphanumeric)
 * @param {string} password - The password (minimum 8 characters)
 * @returns {object} Authentication result with token and user data
 * @throws {Error} If validation fails
 */
function authenticateUser(username, password) {
    // Validate input parameters
    if (!username || !password) {
        throw new Error('Username and password are required');
    }
    
    // Additional validation for username format
    if (!validator.isEmail(username) && !validator.isAlphanumeric(username)) {
        throw new Error('Invalid username format');
    }
    
    // Find user in database
    const user = findUserByUsername(username);
    
    if (!user) {
        // User not found - return generic error for security
        return { success: false, message: 'Invalid credentials' };
    }
    
    // Compare password with stored hash
    const isValid = bcrypt.compareSync(password, user.passwordHash);
    
    if (!isValid) {
        // Log failed attempt
        logFailedLogin(username);
        return { success: false, message: 'Invalid credentials' };
    }
    
    // Generate JWT token with user claims
    const token = jwt.sign(
        { id: user.id, role: user.role }, 
        JWT_SECRET, 
        { expiresIn: TOKEN_EXPIRY }
    );
    
    // Update last login timestamp
    updateLastLogin(user.id);
    
    return {
        success: true,
        token: token,
        user: sanitizeUser(user)
    };
}

// Helper function to find user by username
function findUserByUsername(username) {
    // Database query implementation
    // Returns user object or null
    return null;
}

/**
 * Validates JWT token and returns decoded data
 * @param {string} token - JWT token to validate
 * @returns {object} Validation result with decoded data
 */
function validateToken(token) {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        return { valid: true, data: decoded };
    } catch (error) {
        // Token validation failed
        console.error('Token validation error:', error.message);
        return { valid: false, error: error.message };
    }
}

/**
 * Logs failed login attempt for security monitoring
 */
function logFailedLogin(username) {
    // FIXME
    console.log(`Failed login attempt for: ${username}`);
}

// Update user's last login timestamp
function updateLastLogin(userId) {
    // Database update logic
}

// Remove sensitive data from user object
function sanitizeUser(user) {
    const { passwordHash, ...sanitized } = user;
    return sanitized;
}

// Export all authentication functions
module.exports = {
    authenticateUser,
    validateToken
};
