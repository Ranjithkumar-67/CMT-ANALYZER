#!/usr/bin/env node

/**
 * CMT Analyzer - Simple Server (No Dependencies Required)
 * This version runs with only Node.js built-in modules
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;

// MIME types
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// In-memory session store
const sessions = new Map();
const users = [
    { id: 1, username: 'admin', password: 'admin123', fullName: 'Administrator', department: 'IT' },
    { id: 2, username: 'john.doe', password: 'password123', fullName: 'John Doe', department: 'Engineering' },
    { id: 3, username: 'demo', password: 'demo123', fullName: 'Demo User', department: 'Demo' }
];

// Generate session ID
function generateSessionId() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Parse cookies
function parseCookies(cookieHeader) {
    const cookies = {};
    if (cookieHeader) {
        cookieHeader.split(';').forEach(cookie => {
            const [name, value] = cookie.trim().split('=');
            cookies[name] = value;
        });
    }
    return cookies;
}

// Parse POST body
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                resolve({});
            }
        });
        req.on('error', reject);
    });
}

// Serve static files
function serveStatic(req, res, filePath) {
    const extname = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - File Not Found</h1>');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
}

// Create server
const server = http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = parsedUrl.pathname;
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Parse cookies
    const cookies = parseCookies(req.headers.cookie);
    const sessionId = cookies.sessionId;
    const session = sessions.get(sessionId);

    // API Routes
    if (pathname.startsWith('/api/')) {
        res.setHeader('Content-Type', 'application/json');

        // Login
        if (pathname === '/api/auth/login' && req.method === 'POST') {
            const body = await parseBody(req);
            const user = users.find(u => u.username === body.username && u.password === body.password);
            
            if (user) {
                const newSessionId = generateSessionId();
                const { password, ...userWithoutPassword } = user;
                sessions.set(newSessionId, { user: userWithoutPassword });
                
                res.setHeader('Set-Cookie', `sessionId=${newSessionId}; Path=/; HttpOnly; Max-Age=86400`);
                res.writeHead(200);
                res.end(JSON.stringify({ success: true, user: userWithoutPassword }));
            } else {
                res.writeHead(401);
                res.end(JSON.stringify({ success: false, message: 'Invalid username or password' }));
            }
            return;
        }

        // Logout
        if (pathname === '/api/auth/logout' && req.method === 'POST') {
            if (sessionId) sessions.delete(sessionId);
            res.setHeader('Set-Cookie', 'sessionId=; Path=/; HttpOnly; Max-Age=0');
            res.writeHead(200);
            res.end(JSON.stringify({ success: true }));
            return;
        }

        // Check session
        if (pathname === '/api/auth/session' && req.method === 'GET') {
            if (session) {
                res.writeHead(200);
                res.end(JSON.stringify({ success: true, authenticated: true, user: session.user }));
            } else {
                res.writeHead(200);
                res.end(JSON.stringify({ success: true, authenticated: false }));
            }
            return;
        }

        // Demo response for other API endpoints
        res.writeHead(200);
        res.end(JSON.stringify({ 
            success: true, 
            message: 'Demo mode - Full features require npm install && npm start',
            note: 'This simple server provides login functionality. For file upload and analysis, use the full version.'
        }));
        return;
    }

    // Serve static files
    let filePath = path.join(__dirname, 'public', pathname === '/' ? 'login.html' : pathname);

    // Check if file exists
    fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
            // Try without public directory
            filePath = path.join(__dirname, pathname);
            fs.access(filePath, fs.constants.F_OK, (err) => {
                if (err) {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end('<h1>404 - Page Not Found</h1><p>Try <a href="/DEMO.html">DEMO.html</a> for instant preview!</p>');
                } else {
                    serveStatic(req, res, filePath);
                }
            });
        } else {
            serveStatic(req, res, filePath);
        }
    });
});

server.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║        🎨 CMT Analyzer - Simple Server               ║
║                                                       ║
║        Port: ${PORT}                                      ║
║        Mode: Demo (Login Only)                       ║
║        URL: http://localhost:${PORT}                     ║
║                                                       ║
║        ✨ Try the UI Demo:                            ║
║        http://localhost:${PORT}/DEMO.html                ║
║                                                       ║
║        🔐 Login Page:                                 ║
║        http://localhost:${PORT}/                         ║
║                                                       ║
║        Demo Credentials:                             ║
║        admin / admin123                              ║
║        john.doe / password123                        ║
║        demo / demo123                                ║
║                                                       ║
║        Note: For full features (upload, analysis)    ║
║        run: npm install && npm start                 ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\nShutting down gracefully...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
