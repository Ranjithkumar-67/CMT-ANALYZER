const path = require('path');

class Validator {
  constructor() {
    this.allowedExtensions = [
      '.js', '.jsx', '.ts', '.tsx',
      '.py', '.java', '.c', '.cpp', '.h', '.hpp',
      '.html', '.css', '.scss', '.less',
      '.php', '.rb', '.go', '.rs',
      '.sql', '.md', '.txt',
      '.xml', '.json', '.yaml', '.yml'
    ];
    
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
  }

  // Validate file type
  validateFileType(filename) {
    const ext = path.extname(filename).toLowerCase();
    return this.allowedExtensions.includes(ext);
  }

  // Validate file size
  validateFileSize(size) {
    return size <= this.maxFileSize;
  }

  // Validate file
  validateFile(file) {
    const errors = [];

    if (!file) {
      errors.push('No file provided');
      return { valid: false, errors };
    }

    if (!this.validateFileType(file.originalname)) {
      errors.push(`File type not allowed. Allowed types: ${this.allowedExtensions.join(', ')}`);
    }

    if (!this.validateFileSize(file.size)) {
      errors.push(`File size exceeds maximum allowed size of ${this.maxFileSize / (1024 * 1024)}MB`);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Validate username
  validateUsername(username) {
    if (!username || username.trim().length === 0) {
      return { valid: false, message: 'Username is required' };
    }
    if (username.length < 3) {
      return { valid: false, message: 'Username must be at least 3 characters' };
    }
    return { valid: true };
  }

  // Validate password
  validatePassword(password) {
    if (!password || password.trim().length === 0) {
      return { valid: false, message: 'Password is required' };
    }
    if (password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters' };
    }
    return { valid: true };
  }
}

module.exports = new Validator();
