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
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Administrator', department: 'IT' },
  { id: 2, username: 'john.doe', password: 'password123', fullName: 'John Doe', department: 'Engineering' },
  { id: 3, username: 'demo', password: 'demo123', fullName: 'Demo User', department: 'Demo' }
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

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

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

  // Static files
  let filePath = pathname === '/' ? './public/login.html' : './public' + pathname;
  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404);
        res.end('404 - File Not Found');
      } else {
        res.writeHead(500);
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
        // Not JSON
      }
    }

    // Get session from cookie
    const cookies = parseCookies(req.headers.cookie || '');
    const sessionId = cookies.sessionId;
    const session = sessions.get(sessionId);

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
    } else if (pathname === '/api/analysis/start' && req.method === 'POST') {
      handleAnalysis(session, res);
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Not found' }));
    }
  });
}

function handleLogin(data, res) {
  const { username, password } = data;
  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    const sessionId = generateId();
    const { password: _, ...userWithoutPassword } = user;
    sessions.set(sessionId, { user: userWithoutPassword });

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Set-Cookie': `sessionId=${sessionId}; HttpOnly; Path=/`
    });
    res.end(JSON.stringify({ success: true, user: userWithoutPassword }));
  } else {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Invalid credentials' }));
  }
}

function handleLogout(sessionId, res) {
  if (sessionId) {
    sessions.delete(sessionId);
  }
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Set-Cookie': 'sessionId=; HttpOnly; Path=/; Max-Age=0'
  });
  res.end(JSON.stringify({ success: true }));
}

function handleSession(session, res) {
  if (session && session.user) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, authenticated: true, user: session.user }));
  } else {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, authenticated: false }));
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
    filename: `sample_${type}.js`,
    originalname: `sample_${type}.js`,
    size: Math.floor(Math.random() * 10000) + 1000,
    uploadDate: new Date().toISOString()
  };

  if (!uploadedFiles.has(session.user.id)) {
    uploadedFiles.set(session.user.id, {});
  }
  uploadedFiles.get(session.user.id)[type] = fileInfo;

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: true,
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

function handleAnalysis(session, res) {
  if (!session || !session.user) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not authenticated' }));
    return;
  }

  // Simulate analysis
  const analysis = {
    beforeCount: 12,
    afterCount: 15,
    added: Array(5).fill({ line: 10, content: 'Added comment', type: 'single' }),
    removed: Array(2).fill({ line: 5, content: 'Removed comment', type: 'single' }),
    modified: Array(3).fill({ before: {}, after: {} }),
    unchanged: [],
    missing: Array(1).fill({ line: 20, content: 'TODO', reason: 'Incomplete' })
  };

  const statistics = {
    changesCount: 10,
    completionRate: 93,
    qualityScore: 85
  };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: true,
    analysis,
    statistics,
    report: {
      url: '/reports/demo-report.pdf',
      filename: 'CMT_Analysis_Demo.pdf'
    }
  }));
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (cookieHeader) {
    cookieHeader.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      cookies[parts[0].trim()] = parts[1];
    });
  }
  return cookies;
}

function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

server.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🎨 CMT Analyzer - Premium UI Edition');
  console.log('='.repeat(60));
  console.log(`\n✅ Server running at: http://localhost:${PORT}`);
  console.log('\n📌 Quick Start:');
  console.log('   1. Open: http://localhost:' + PORT);
  console.log('   2. Login: admin / admin123');
  console.log('   3. Upload sample files from samples/ folder');
  console.log('   4. Click "Start Analysis"');
  console.log('   5. Watch the confetti celebration! 🎊');
  console.log('\n' + '='.repeat(60) + '\n');
});
