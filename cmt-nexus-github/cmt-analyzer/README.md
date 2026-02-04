# CMT Analysis Tool

A professional web application for analyzing changes in code comments (CMTs) between file versions with comprehensive PDF reporting.

## 🎥 Visual Showcase

### Login Page
- Animated floating orbs background
- Glassmorphism card design
- Pulsing logo with ripple effects
- Smooth hover transitions on credentials
- Success celebration animation

### Dashboard
- Modern gradient-based color scheme
- Smooth page load animations
- Interactive upload areas with ripple effects
- Animated statistics counters
- Confetti celebration on analysis completion
- Beautiful PDF report download

> **See it in action!** Check out `UI_FEATURES.md` for detailed documentation of all animations and effects.

## Features

- 🎨 **Stunning Modern UI** - Vibrant gradients, smooth animations, and delightful micro-interactions
- 🔐 **User Authentication** - Secure login system with predefined user credentials
- 📁 **File Upload** - Support for uploading "before" and "after" files for comparison with drag & drop
- 🔍 **Intelligent Analysis** - Automated detection of:
  - Added comments
  - Removed comments
  - Modified comments
  - Missing or incomplete comments
- 📊 **Professional PDF Reports** - Corporate-style reports with:
  - User information and timestamps
  - File metadata
  - Detailed analysis tables
  - Visual highlights for changes
  - Summary statistics
- ✨ **Premium Animations** - Confetti celebrations, counter animations, smooth transitions
- 🎯 **Interactive Dashboard** - Clean, responsive interface with glassmorphism effects
- 🌈 **Beautiful Color Scheme** - Vibrant gradients and modern color palette
- 💫 **Micro-Interactions** - Every click, hover, and action provides delightful feedback

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **PDF Generation**: PDFKit
- **File Processing**: Multer, diff library
- **Authentication**: Session-based with express-session

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/cmt-analyzer.git
cd cmt-analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Create uploads directory:
```bash
mkdir -p uploads reports
```

4. Start the server:
```bash
npm start
```

5. Access the application:
```
http://localhost:3000
```

## Default Login Credentials

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Administrator |
| john.doe | password123 | Developer |
| jane.smith | password123 | Developer |
| demo | demo123 | Demo User |

## Usage

1. **Login**: Use any of the default credentials to access the dashboard
2. **Upload Files**: 
   - Click "Upload Before File" to select the original file
   - Click "Upload After File" to select the modified file
3. **Analyze**: Click "Start Analysis" to process the files
4. **Download Report**: View the generated PDF report and download it

## File Support

The tool supports analysis of:
- JavaScript (.js)
- Python (.py)
- Java (.java)
- C/C++ (.c, .cpp, .h)
- HTML (.html)
- CSS (.css)
- Any text-based source code files

## Report Features

Generated PDF reports include:

- **Header Section**: Company branding, report title, generation timestamp
- **User Information**: Username, date/time of analysis
- **File Metadata**: Before/After filenames, file sizes, upload dates
- **Analysis Summary**: 
  - Total comments in before file
  - Total comments in after file
  - Comments added
  - Comments removed
  - Comments modified
  - Missing/incomplete comments
- **Detailed Tables**: Line-by-line comparison with highlighting
- **Visual Indicators**: Color-coded changes (green for added, red for removed, yellow for modified)

## Project Structure

```
cmt-analyzer/
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── login.js
│   │   ├── dashboard.js
│   │   └── analysis.js
│   ├── login.html
│   └── dashboard.html
├── src/
│   ├── config/
│   │   └── users.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── fileService.js
│   │   ├── analysisService.js
│   │   └── pdfService.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── analysis.js
│   └── utils/
│       ├── commentExtractor.js
│       └── validator.js
├── uploads/
├── reports/
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/session` - Get current session

### File Operations
- `POST /api/upload/before` - Upload before file
- `POST /api/upload/after` - Upload after file
- `GET /api/files/list` - List uploaded files

### Analysis
- `POST /api/analysis/start` - Start analysis
- `GET /api/analysis/report/:id` - Get PDF report
- `GET /api/analysis/history` - Get analysis history

## Security Features

- Session-based authentication
- File type validation
- File size limits (10MB max)
- CSRF protection ready
- Secure file handling

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
- Open an issue on GitHub
- Email: support@cmtanalyzer.com

## Roadmap

- [ ] Multi-language support
- [ ] Advanced diff visualization
- [ ] Email report delivery
- [ ] Team collaboration features
- [ ] Integration with version control systems (Git, SVN)
- [ ] Custom comment patterns
- [ ] Batch file analysis
- [ ] API for third-party integrations

## Changelog

### Version 1.0.0 (Initial Release)
- User authentication system
- File upload functionality
- CMT analysis engine
- PDF report generation
- Responsive dashboard UI
