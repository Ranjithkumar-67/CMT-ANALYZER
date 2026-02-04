// Sample JavaScript file - BEFORE version
// This file contains various types of comments for testing

/**
 * User Authentication Module
 * Handles user login, logout, and session management
 */

// Import required modules
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Configuration constants
const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Authenticates a user with username and password
 * @param {string} username - The username
 * @param {string} password - The password
 * @returns {object} Authentication result
 */
function authenticateUser(username, password) {
    // TODO: Add input validation
    
    // Find user in database
    const user = findUserByUsername(username);
    
    if (!user) {
        return { success: false, message: 'User not found' };
    }
    
    // Compare password with hash
    const isValid = bcrypt.compareSync(password, user.passwordHash);
    
    if (!isValid) {
        // Invalid password
        return { success: false, message: 'Invalid credentials' };
    }
    
    // Generate JWT token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });
    
    return {
        success: true,
        token: token,
        user: user
    };
}

// Helper function to find user
function findUserByUsername(username) {
    // Database query logic here
    return null;
}

/**
 * Validates JWT token
 */
function validateToken(token) {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        return { valid: true, data: decoded };
    } catch (error) {
        return { valid: false };
    }
}

// Export functions
module.exports = {
    authenticateUser,
    validateToken
};
