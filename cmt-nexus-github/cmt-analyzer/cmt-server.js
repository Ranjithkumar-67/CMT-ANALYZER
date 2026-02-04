const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const sessions = new Map();
const files = new Map();

const users = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Administrator', dept: 'IT' },
  { id: 2, username: 'john.doe', password: 'password123', fullName: 'John Doe', dept: 'Engineering' },
  { id: 3, username: 'demo', password: 'demo123', fullName: 'Demo User', dept: 'Demo' }
];

const mimeTypes = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpg',
  '.svg': 'image/svg+xml'
};

function generateId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function parseCookies(str) {
  const cookies = {};
  if (str) str.split(';').forEach(c => {
    const [k, v] = c.trim().split('=');
    if (k && v) cookies[k] = v;
  });
  return cookies;
}

function sendJSON(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  
  console.log(`${req.method} ${pathname}`);

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  // API routes
  if (pathname.startsWith('/api/')) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = body ? (()=>{try{return JSON.parse(body)}catch{return{}}})() : {};
      const cookies = parseCookies(req.headers.cookie || '');
      const session = sessions.get(cookies.sessionId);
      handleAPI(pathname, req.method, data, session, res);
    });
    return;
  }

  // Static files
  let filePath = pathname === '/' ? '/login.html' : pathname;
  filePath = path.join(__dirname, 'public', filePath);
  
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('404 Not Found');
    } else {
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
      res.end(content);
    }
  });
});

function handleAPI(path, method, data, session, res) {
  // Login
  if (path === '/api/auth/login' && method === 'POST') {
    const user = users.find(u => u.username === data.username && u.password === data.password);
    if (user) {
      const sid = generateId();
      const { password, ...safe } = user;
      sessions.set(sid, { user: safe });
      res.setHeader('Set-Cookie', `sessionId=${sid}; HttpOnly; Path=/; Max-Age=86400`);
      return sendJSON(res, 200, { success: true, user: safe });
    }
    return sendJSON(res, 401, { success: false, message: 'Invalid credentials' });
  }

  // Logout
  if (path === '/api/auth/logout' && method === 'POST') {
    res.setHeader('Set-Cookie', 'sessionId=; HttpOnly; Path=/; Max-Age=0');
    return sendJSON(res, 200, { success: true });
  }

  // Session
  if (path === '/api/auth/session' && method === 'GET') {
    if (session) {
      return sendJSON(res, 200, { success: true, authenticated: true, user: session.user });
    }
    return sendJSON(res, 200, { success: true, authenticated: false });
  }

  // Auth required from here
  if (!session) {
    return sendJSON(res, 401, { success: false, message: 'Not authenticated' });
  }

  // Upload
  if (path === '/api/upload/before' && method === 'POST') {
    if (!files.has(session.user.id)) files.set(session.user.id, {});
    files.get(session.user.id).before = {
      filename: 'sample_before.js',
      size: 5432,
      uploadDate: new Date().toISOString()
    };
    return sendJSON(res, 200, {
      success: true,
      file: { filename: 'sample_before.js', size: 5432 }
    });
  }

  if (path === '/api/upload/after' && method === 'POST') {
    if (!files.has(session.user.id)) files.set(session.user.id, {});
    files.get(session.user.id).after = {
      filename: 'sample_after.js',
      size: 6234,
      uploadDate: new Date().toISOString()
    };
    return sendJSON(res, 200, {
      success: true,
      file: { filename: 'sample_after.js', size: 6234 }
    });
  }

  // Upload status
  if (path === '/api/upload/status' && method === 'GET') {
    const userFiles = files.get(session.user.id) || {};
    return sendJSON(res, 200, {
      success: true,
      beforeFile: userFiles.before || null,
      afterFile: userFiles.after || null
    });
  }

  // Delete
  if (path.match(/^\/api\/upload\/file\/(before|after)$/) && method === 'DELETE') {
    const type = path.split('/').pop();
    const userFiles = files.get(session.user.id);
    if (userFiles && userFiles[type]) delete userFiles[type];
    return sendJSON(res, 200, { success: true });
  }

  // Analysis
  if (path === '/api/analysis/start' && method === 'POST') {
    return sendJSON(res, 200, {
      success: true,
      analysis: {
        beforeCount: 12,
        afterCount: 15,
        added: Array(5).fill({ line: 10, content: 'New comment', type: 'single' }),
        removed: Array(2).fill({ line: 5, content: 'Old comment', type: 'single' }),
        modified: Array(3).fill({ before: {}, after: {} }),
        unchanged: [],
        missing: [{ line: 20, content: 'FIXME', reason: 'Incomplete' }]
      },
      statistics: {
        changesCount: 10,
        completionRate: 93,
        qualityScore: 85
      },
      report: {
        url: '/reports/demo.pdf',
        filename: 'CMT_Analysis_Demo.pdf'
      }
    });
  }

  sendJSON(res, 404, { success: false, message: 'Not found' });
}

server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║       CMT ANALYZER - RUNNING ON PORT ${PORT}          ║
╚══════════════════════════════════════════════════════╝

🌐 URL: http://localhost:${PORT}
🔐 Login: admin / admin123

Press Ctrl+C to stop
`);
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} busy. Kill with: pkill -f cmt-server`);
    process.exit(1);
  }
});
