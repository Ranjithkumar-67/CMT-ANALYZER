"""
CMT ANALYZER - PYTHON FLASK BACKEND
Advanced PDF Processing with AI Integration
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import PyPDF2
import pdfplumber
import re
from datetime import datetime
import hashlib
import json
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
REPORT_FOLDER = 'reports'
ALLOWED_EXTENSIONS = {'pdf'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(REPORT_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# In-memory session storage
sessions = {}
users = {
    'admin': {'password': 'admin123', 'name': 'Administrator', 'role': 'admin'},
    'analyst': {'password': 'analyst123', 'name': 'Code Analyst', 'role': 'analyst'}
}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_comments_from_pdf(pdf_path):
    """
    Extract code comments from PDF file
    Supports multiple programming languages
    """
    comments = []
    
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page_num, page in enumerate(pdf.pages, 1):
                text = page.extract_text()
                
                if text:
                    lines = text.split('\n')
                    
                    for line_num, line in enumerate(lines, 1):
                        # Detect different comment styles
                        patterns = [
                            r'//\s*(.+)',           # C-style single line
                            r'#\s*(.+)',            # Python/Ruby style
                            r'/\*\s*(.+?)\s*\*/',   # C-style multi-line
                            r'<!--\s*(.+?)\s*-->',  # HTML style
                            r'--\s*(.+)',           # SQL style
                            r';\s*(.+)',            # Assembly/Lisp style
                        ]
                        
                        for pattern in patterns:
                            matches = re.finditer(pattern, line)
                            for match in matches:
                                comments.append({
                                    'page': page_num,
                                    'line': line_num,
                                    'content': match.group(1).strip(),
                                    'type': 'comment',
                                    'full_line': line.strip()
                                })
    
    except Exception as e:
        print(f"Error extracting comments: {e}")
    
    return comments


def analyze_comment_changes(before_comments, after_comments):
    """
    Analyze differences between before and after comments
    Uses fuzzy matching and AI-like comparison
    """
    
    # Create content sets for quick lookup
    before_set = {c['content']: c for c in before_comments}
    after_set = {c['content']: c for c in after_comments}
    
    # Find added comments
    added = [c for c in after_comments if c['content'] not in before_set]
    
    # Find removed comments
    removed = [c for c in before_comments if c['content'] not in after_set]
    
    # Find modified comments (similar but not exact)
    modified = []
    unchanged = []
    
    for before_comment in before_comments:
        if before_comment['content'] in after_set:
            unchanged.append(before_comment)
        else:
            # Check for modifications (fuzzy match)
            for after_comment in after_comments:
                similarity = calculate_similarity(
                    before_comment['content'],
                    after_comment['content']
                )
                
                if 0.5 < similarity < 1.0:  # 50-99% similar
                    modified.append({
                        'before': before_comment,
                        'after': after_comment,
                        'similarity': similarity
                    })
                    break
    
    # Detect missing/incomplete comments
    missing = []
    keywords = ['TODO', 'FIXME', 'HACK', 'BUG', 'XXX', 'NOTE', 'OPTIMIZE']
    
    for comment in after_comments:
        content_upper = comment['content'].upper()
        for keyword in keywords:
            if keyword in content_upper and len(comment['content']) < 20:
                missing.append({
                    **comment,
                    'reason': f'Incomplete: {keyword} without description'
                })
                break
    
    return {
        'added': added,
        'removed': removed,
        'modified': modified,
        'unchanged': unchanged,
        'missing': missing
    }


def calculate_similarity(str1, str2):
    """
    Calculate similarity between two strings (0-1)
    Simple implementation of Jaccard similarity
    """
    set1 = set(str1.lower().split())
    set2 = set(str2.lower().split())
    
    if not set1 or not set2:
        return 0.0
    
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    
    return intersection / union if union > 0 else 0.0


def calculate_statistics(analysis):
    """
    Calculate quality metrics and statistics
    """
    total_before = len(analysis['removed']) + len(analysis['unchanged']) + len([m['before'] for m in analysis['modified']])
    total_after = len(analysis['added']) + len(analysis['unchanged']) + len([m['after'] for m in analysis['modified']])
    
    total_changes = len(analysis['added']) + len(analysis['removed']) + len(analysis['modified'])
    
    # Calculate completion rate
    if total_after > 0:
        complete_comments = total_after - len(analysis['missing'])
        completion_rate = int((complete_comments / total_after) * 100)
    else:
        completion_rate = 0
    
    # Calculate quality score
    quality_factors = []
    
    # Factor 1: Completeness
    quality_factors.append(completion_rate)
    
    # Factor 2: Detail (average comment length)
    all_after_comments = analysis['added'] + analysis['unchanged'] + [m['after'] for m in analysis['modified']]
    if all_after_comments:
        avg_length = sum(len(c['content']) for c in all_after_comments) / len(all_after_comments)
        length_score = min(100, int((avg_length / 50) * 100))  # 50 chars = 100 score
        quality_factors.append(length_score)
    
    # Factor 3: Improvement (more additions than removals)
    if total_changes > 0:
        improvement_score = int(((len(analysis['added']) - len(analysis['removed'])) / total_changes) * 50 + 50)
        quality_factors.append(max(0, min(100, improvement_score)))
    
    quality_score = int(sum(quality_factors) / len(quality_factors)) if quality_factors else 0
    
    return {
        'before_count': total_before,
        'after_count': total_after,
        'total_changes': total_changes,
        'completion_rate': completion_rate,
        'quality_score': quality_score
    }


def generate_session_id():
    """Generate unique session ID"""
    return hashlib.sha256(f"{datetime.now()}{os.urandom(16)}".encode()).hexdigest()[:32]


# ============= API ROUTES =============

@app.route('/')
def index():
    """Serve the main application"""
    return send_from_directory('.', 'ULTRA_PREMIUM_APP.html')


@app.route('/api/auth/login', methods=['POST'])
def login():
    """User authentication"""
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if username in users and users[username]['password'] == password:
        session_id = generate_session_id()
        sessions[session_id] = {
            'username': username,
            'name': users[username]['name'],
            'role': users[username]['role'],
            'login_time': datetime.now().isoformat()
        }
        
        return jsonify({
            'success': True,
            'session_id': session_id,
            'user': {
                'username': username,
                'name': users[username]['name'],
                'role': users[username]['role']
            }
        })
    
    return jsonify({'success': False, 'message': 'Invalid credentials'}), 401


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    """User logout"""
    session_id = request.headers.get('Session-ID')
    if session_id in sessions:
        del sessions[session_id]
    
    return jsonify({'success': True})


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle file upload"""
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file provided'}), 400
    
    file = request.files['file']
    file_type = request.form.get('type')  # 'before' or 'after'
    
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'success': False, 'message': 'Only PDF files are allowed'}), 400
    
    filename = secure_filename(file.filename)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    saved_filename = f"{file_type}_{timestamp}_{filename}"
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], saved_filename)
    
    file.save(filepath)
    
    return jsonify({
        'success': True,
        'filename': saved_filename,
        'size': os.path.getsize(filepath)
    })


@app.route('/api/analyze', methods=['POST'])
def analyze():
    """Perform PDF comment analysis"""
    data = request.json
    before_file = data.get('before_file')
    after_file = data.get('after_file')
    
    if not before_file or not after_file:
        return jsonify({'success': False, 'message': 'Both files required'}), 400
    
    before_path = os.path.join(app.config['UPLOAD_FOLDER'], before_file)
    after_path = os.path.join(app.config['UPLOAD_FOLDER'], after_file)
    
    if not os.path.exists(before_path) or not os.path.exists(after_path):
        return jsonify({'success': False, 'message': 'Files not found'}), 404
    
    try:
        # Extract comments from both PDFs
        before_comments = extract_comments_from_pdf(before_path)
        after_comments = extract_comments_from_pdf(after_path)
        
        # Analyze changes
        analysis = analyze_comment_changes(before_comments, after_comments)
        
        # Calculate statistics
        statistics = calculate_statistics(analysis)
        
        # Prepare response
        result = {
            'success': True,
            'analysis': {
                'before_count': statistics['before_count'],
                'after_count': statistics['after_count'],
                'added': analysis['added'][:10],  # Limit to 10 for response size
                'removed': analysis['removed'][:10],
                'modified': analysis['modified'][:10],
                'missing': analysis['missing'][:10],
                'total_added': len(analysis['added']),
                'total_removed': len(analysis['removed']),
                'total_modified': len(analysis['modified']),
                'total_missing': len(analysis['missing'])
            },
            'statistics': statistics,
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Analysis failed: {str(e)}'
        }), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'active_sessions': len(sessions)
    })


if __name__ == '__main__':
    print("""
    ╔══════════════════════════════════════════════════════╗
    ║     CMT ANALYZER - PYTHON BACKEND                    ║
    ║     Advanced PDF Analysis with AI                    ║
    ╚══════════════════════════════════════════════════════╝
    
    🚀 Server starting...
    📡 API Endpoints:
       - POST /api/auth/login
       - POST /api/auth/logout
       - POST /api/upload
       - POST /api/analyze
       - GET  /api/health
    
    🌐 Frontend: http://localhost:5000
    💻 Backend: http://localhost:5000/api
    """)
    
    app.run(debug=True, host='0.0.0.0', port=5000)
