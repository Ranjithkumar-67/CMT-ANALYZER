# 🚀 Quick Start Guide - CMT Analyzer

## Get Started in 5 Minutes!

### Step 1: Prerequisites Check ✓

Make sure you have installed:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

Check your versions:
```bash
node --version
npm --version
```

### Step 2: Installation 📥

#### Option A: Quick Install (Linux/Mac)
```bash
# Navigate to the project directory
cd cmt-analyzer

# Run the installation script
chmod +x install.sh
./install.sh
```

#### Option B: Manual Install (All Platforms)
```bash
# Navigate to the project directory
cd cmt-analyzer

# Install dependencies
npm install

# Create necessary directories
mkdir -p uploads reports

# Copy environment file
cp .env.example .env
```

### Step 3: Start the Server 🌐

```bash
npm start
```

You should see:
```
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║        CMT Analyzer Server Running                   ║
║                                                       ║
║        Port: 3000                                     ║
║        Environment: development                      ║
║        URL: http://localhost:3000                    ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
```

### Step 4: Access the Application 🎯

Open your browser and visit:
```
http://localhost:3000
```

### Step 5: Login 🔐

Use any of these demo credentials:

| Username   | Password    | Role          |
|------------|-------------|---------------|
| admin      | admin123    | Administrator |
| john.doe   | password123 | Developer     |
| demo       | demo123     | Demo User     |

### Step 6: Test the Application 🧪

1. **Login** with any demo credentials
2. **Upload Before File** - Click on the left upload area
3. **Upload After File** - Click on the right upload area
4. **Click "Start Analysis"** - Wait for processing
5. **Download PDF Report** - Click the download button

#### Test Files Provided

Use the sample files in the `samples/` directory:
- `sample_before.js` - Original file
- `sample_after.js` - Modified file with comment changes

### Step 7: View Results 📊

After analysis, you'll see:
- **Statistics Cards** - Total changes, completion rate, quality score
- **Summary Table** - Detailed breakdown of changes
- **PDF Report** - Professional report ready to download

---

## 🎨 Features Overview

### User Authentication
- Secure login system
- Session management
- Multiple user roles

### File Upload
- Drag & drop support
- Multiple file format support
- File validation
- Preview before analysis

### Analysis Engine
- Detects added comments
- Identifies removed comments
- Finds modified comments
- Flags incomplete comments

### PDF Reports
- Professional corporate styling
- User information
- File metadata
- Detailed change tables
- Visual indicators
- Download ready

---

## 📁 Project Structure

```
cmt-analyzer/
├── public/              # Frontend files
│   ├── css/            # Stylesheets
│   ├── js/             # JavaScript files
│   ├── login.html      # Login page
│   └── dashboard.html  # Main dashboard
├── src/                # Backend source code
│   ├── config/         # Configuration files
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   └── utils/          # Utility functions
├── uploads/            # Uploaded files (auto-created)
├── reports/            # Generated reports (auto-created)
├── samples/            # Sample test files
├── server.js           # Main server file
└── package.json        # Dependencies
```

---

## 🐳 Docker Quick Start (Optional)

If you prefer Docker:

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 🛠️ Troubleshooting

### Port Already in Use
```bash
# Change port in .env file
PORT=3001
```

### Installation Fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Can't Upload Files
```bash
# Check directory permissions
chmod 755 uploads
chmod 755 reports
```

---

## 📞 Need Help?

- 📖 Read the full [README.md](README.md)
- 🚀 Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- 🤝 See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines
- 🐛 Open an issue on GitHub

---

## ✨ What's Next?

- Customize user credentials in `src/config/users.js`
- Modify styling in `public/css/style.css`
- Add your company logo
- Configure email notifications
- Set up production deployment

---

## 🎉 You're All Set!

Enjoy using CMT Analyzer for your code comment tracking needs!

**Quick Tips:**
- Keep files under 10MB
- Supported formats: .js, .py, .java, .c, .cpp, .html, .css, etc.
- Reports are stored in the `reports/` directory
- Use different accounts to test role-based features

---

Made with ❤️ for developers who care about code documentation
