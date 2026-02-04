const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;

// Simple session storage (in-memory)
const sessions = new Map();
const uploadedFiles = new Map();

// User database
const users = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Administrator', department: 'IT', role: 'admin' },
  { id: 2, username: 'john.doe', password: 'password123', fullName: 'John Doe', department: 'Engineering', role: 'developer' },
  { id: 3, username: 'demo', password: 'demo123', fullName: 'Demo User', department: 'Demo', role: 'viewer' }
];

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  console.log(`${req.method} ${pathname}`);

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Cookie');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API Routes
  if (pathname.startsWith('/api/')) {
    handleAPI(req, res, pathname);
    return;
  }

  // Static files - fix the path resolution
  let filePath;
  if (pathname === '/' || pathname === '/login.html') {
    filePath = path.join(__dirname, 'public', 'login.html');
  } else if (pathname === '/dashboard.html') {
    filePath = path.join(__dirname, 'public', 'dashboard.html');
  } else {
    filePath = path.join(__dirname, 'public', pathname);
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        console.log(`File not found: ${filePath}`);
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 - File Not Found: ' + pathname);
      } else {
        console.error('Error reading file:', error);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 - Internal Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

function handleAPI(req, res, pathname) {
  let body = '';
  
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    // Parse body if exists
    let data = {};
    if (body) {
      try {
        data = JSON.parse(body);
      } catch (e) {
        console.error('JSON parse error:', e);
      }
    }

    // Get session from cookie
    const cookies = parseCookies(req.headers.cookie || '');
    const sessionId = cookies.sessionId;
    const session = sessions.get(sessionId);

    console.log('Session ID:', sessionId);
    console.log('Session:', session);

    // Routes
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      handleLogin(data, res);
    } else if (pathname === '/api/auth/logout' && req.method === 'POST') {
      handleLogout(sessionId, res);
    } else if (pathname === '/api/auth/session' && req.method === 'GET') {
      handleSession(session, res);
    } else if (pathname === '/api/upload/before' && req.method === 'POST') {
      handleUpload('before', session, res);
    } else if (pathname === '/api/upload/after' && req.method === 'POST') {
      handleUpload('after', session, res);
    } else if (pathname === '/api/upload/status' && req.method === 'GET') {
      handleUploadStatus(session, res);
    } else if (pathname.startsWith('/api/upload/file/') && req.method === 'DELETE') {
      const type = pathname.split('/').pop();
      handleDeleteFile(type, session, res);
    } else if (pathname === '/api/analysis/start' && req.method === 'POST') {
      handleAnalysis(session, res);
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'API endpoint not found' }));
    }
  });
}

function handleLogin(data, res) {
  console.log('Login attempt:', data);
  const { username, password } = data;
  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    const sessionId = generateId();
    const { password: _, ...userWithoutPassword } = user;
    sessions.set(sessionId, { user: userWithoutPassword, loginTime: new Date().toISOString() });

    console.log('Login successful:', username);
    console.log('Created session:', sessionId);

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Set-Cookie': `sessionId=${sessionId}; HttpOnly; Path=/; Max-Age=86400`
    });
    res.end(JSON.stringify({ 
      success: true, 
      message: 'Login successful',
      user: userWithoutPassword 
    }));
  } else {
    console.log('Login failed:', username);
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: false, 
      message: 'Invalid username or password' 
    }));
  }
}

function handleLogout(sessionId, res) {
  if (sessionId) {
    sessions.delete(sessionId);
    console.log('Logged out session:', sessionId);
  }
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Set-Cookie': 'sessionId=; HttpOnly; Path=/; Max-Age=0'
  });
  res.end(JSON.stringify({ success: true, message: 'Logout successful' }));
}

function handleSession(session, res) {
  if (session && session.user) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: true, 
      authenticated: true, 
      user: session.user 
    }));
  } else {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: true, 
      authenticated: false 
    }));
  }
}

function handleUpload(type, session, res) {
  if (!session || !session.user) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not authenticated' }));
    return;
  }

  // Simulate file upload
  const fileInfo = {
    filename: `sample_${type}_${Date.now()}.js`,
    originalname: `sample_${type}.js`,
    size: Math.floor(Math.random() * 10000) + 1000,
    uploadDate: new Date().toISOString()
  };

  if (!uploadedFiles.has(session.user.id)) {
    uploadedFiles.set(session.user.id, {});
  }
  uploadedFiles.get(session.user.id)[type] = fileInfo;

  console.log(`File uploaded: ${type} for user ${session.user.username}`);

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: true,
    message: `${type.charAt(0).toUpperCase() + type.slice(1)} file uploaded successfully`,
    file: { filename: fileInfo.originalname, size: fileInfo.size }
  }));
}

function handleUploadStatus(session, res) {
  if (!session || !session.user) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not authenticated' }));
    return;
  }

  const files = uploadedFiles.get(session.user.id) || {};
  
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: true,
    beforeFile: files.before || null,
    afterFile: files.after || null
  }));
}

function handleDeleteFile(type, session, res) {
  if (!session || !session.user) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not authenticated' }));
    return;
  }

  const files = uploadedFiles.get(session.user.id);
  if (files && files[type]) {
    delete files[type];
    console.log(`Deleted ${type} file for user ${session.user.username}`);
  }

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: true,
    message: 'File deleted successfully'
  }));
}

function handleAnalysis(session, res) {
  if (!session || !session.user) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not authenticated' }));
    return;
  }

  const files = uploadedFiles.get(session.user.id) || {};
  
  if (!files.before || !files.after) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      success: false, 
      message: 'Both before and after files are required' 
    }));
    return;
  }

  // Simulate analysis with realistic data
  const analysis = {
    beforeCount: 12,
    afterCount: 15,
    added: [
      { line: 10, content: 'Added validation check', type: 'single' },
      { line: 25, content: 'New error handling', type: 'single' },
      { line: 40, content: 'Performance optimization note', type: 'single' },
      { line: 55, content: 'Security fix documentation', type: 'single' },
      { line: 70, content: 'Updated API reference', type: 'single' }
    ],
    removed: [
      { line: 5, content: 'Obsolete comment removed', type: 'single' },
      { line: 15, content: 'Old TODO item', type: 'single' }
    ],
    modified: [
      { 
        before: { line: 20, content: 'Basic implementation', type: 'single' },
        after: { line: 20, content: 'Enhanced implementation with caching', type: 'single' }
      },
      {
        before: { line: 35, content: 'Simple validation', type: 'single' },
        after: { line: 35, content: 'Comprehensive validation with error messages', type: 'single' }
      },
      {
        before: { line: 50, content: 'Returns data', type: 'single' },
        after: { line: 50, content: 'Returns formatted data with metadata', type: 'single' }
      }
    ],
    unchanged: [],
    missing: [
      { line: 80, content: 'FIXME', reason: 'Incomplete comment', type: 'single' }
    ]
  };

  const statistics = {
    changesCount: analysis.added.length + analysis.removed.length + analysis.modified.length,
    completionRate: Math.round(((analysis.afterCount - analysis.missing.length) / analysis.afterCount) * 100),
    qualityScore: 85,
    totalBefore: analysis.beforeCount,
    totalAfter: analysis.afterCount
  };

  console.log(`Analysis completed for user ${session.user.username}`);

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: true,
    message: 'Analysis completed successfully',
    analysis,
    statistics,
    report: {
      url: '/reports/demo-report.pdf',
      filename: `CMT_Analysis_${session.user.username}_${Date.now()}.pdf`
    }
  }));
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (cookieHeader) {
    cookieHeader.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      if (parts.length === 2) {
        cookies[parts[0].trim()] = parts[1].trim();
      }
    });
  }
  return cookies;
}

function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Error handling
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

server.listen(PORT, () => {
  console.log('\n' + '═'.repeat(70));
  console.log('🎨 CMT ANALYZER - PREMIUM UI EDITION');
  console.log('═'.repeat(70));
  console.log(`\n✅ Server running at: http://localhost:${PORT}`);
  console.log('\n📌 Quick Start:');
  console.log(`   1. Open: http://localhost:${PORT}`);
  console.log('   2. Login: admin / admin123');
  console.log('   3. Upload files and click "Start Analysis"');
  console.log('   4. Watch the confetti celebration! 🎊');
  console.log('\n📁 Files location:');
  console.log(`   Server: ${__dirname}`);
  console.log(`   Public: ${path.join(__dirname, 'public')}`);
  console.log('\n' + '═'.repeat(70) + '\n');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Error: Port ${PORT} is already in use!`);
    console.error('\nTry one of these solutions:');
    console.error(`   1. Kill the process: pkill -f simple-server`);
    console.error(`   2. Change PORT in server.js`);
    console.error(`   3. Wait a moment and try again\n`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
  }
});
