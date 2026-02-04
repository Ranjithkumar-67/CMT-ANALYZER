// Predefined user credentials
// In production, use a database with hashed passwords

const users = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123', // In production, use bcrypt hashed passwords
    fullName: 'Administrator',
    email: 'admin@company.com',
    role: 'admin',
    department: 'IT'
  },
  {
    id: 2,
    username: 'john.doe',
    password: 'password123',
    fullName: 'John Doe',
    email: 'john.doe@company.com',
    role: 'developer',
    department: 'Engineering'
  },
  {
    id: 3,
    username: 'jane.smith',
    password: 'password123',
    fullName: 'Jane Smith',
    email: 'jane.smith@company.com',
    role: 'developer',
    department: 'Engineering'
  },
  {
    id: 4,
    username: 'demo',
    password: 'demo123',
    fullName: 'Demo User',
    email: 'demo@company.com',
    role: 'viewer',
    department: 'Demo'
  }
];

module.exports = users;
