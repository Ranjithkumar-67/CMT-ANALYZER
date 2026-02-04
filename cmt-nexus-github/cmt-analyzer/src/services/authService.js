const users = require('../config/users');

class AuthService {
  // Authenticate user
  authenticate(username, password) {
    const user = users.find(
      u => u.username === username && u.password === password
    );

    if (user) {
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      return {
        success: true,
        user: userWithoutPassword
      };
    }

    return {
      success: false,
      message: 'Invalid username or password'
    };
  }

  // Get user by ID
  getUserById(id) {
    const user = users.find(u => u.id === id);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  }

  // Validate session
  validateSession(session) {
    return session && session.user && session.user.id;
  }

  // Create user session
  createSession(req, user) {
    req.session.user = user;
    req.session.loginTime = new Date().toISOString();
  }

  // Destroy user session
  destroySession(req) {
    return new Promise((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

module.exports = new AuthService();
