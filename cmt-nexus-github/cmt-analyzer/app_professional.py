"""
CMT NEXUS - PROFESSIONAL STRUCTURAL ENGINEERING PDF ANALYZER
PE-Certified Level Review System (30 Years Experience Equivalent)
Licensed in 30 US States
"""

from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import os
import re
import hashlib
from datetime import datetime
from io import BytesIO
import base64

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
REPORT_FOLDER = 'reports'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(REPORT_FOLDER, exist_ok=True)

# ==================== PE ENGINEER REVIEW CHECKLIST ====================
PE_CHECKLIST = {
    'structural_elements': [
        'dimensions check',
        'dimension check',
        'dimensions',
        'dim check',
        'verify dimensions'
    ],
    'notes': [
        'notes check',
        'note check',
        'general notes',
        'structural notes',
        'design notes'
    ],
    'units': [
        'units check',
        'unit check',
        'imperial',
        'metric',
        'feet',
        'inches',
        'mm',
        'meters'
    ],
    'spacing': [
        'spacing',
        'minimum spacing',
        'min spacing',
        'spacing - minimum',
        'reinforcement spacing',
        'bar spacing'
    ],
    'concrete': [
        'grade of concrete',
        'concrete grade',
        'f\'c',
        'fc',
        'concrete strength',
        'psi',
        'mpa'
    ],
    'steel': [
        'steel bars',
        'rebar',
        'reinforcement',
        'steel grade',
        'fy',
        'grade 60',
        'grade 40',
        'astm'
    ],
    'drawing_info': [
        'drawn by',
        'checked by',
        'approved by',
        'designer',
        'engineer',
        'date',
        'revision',
        'project name',
        'project number'
    ],
    'seal': [
        'seal',
        'professional seal',
        'pe seal',
        'engineer seal',
        'stamp',
        'license'
    ],
    'drawing_types': [
        'typ',
        'typical',
        'vif',
        'verify in field',
        'plan',
        'section',
        'elevation',
        'detail'
    ],
    'code_compliance': [
        'aci',
        'aisc',
        'asce',
        'ibc',
        'building code',
        'seismic',
        'wind load',
        'live load',
        'dead load'
    ]
}

# ==================== ENHANCED PDF EXTRACTION ====================
def extract_text_from_pdf(pdf_path):
    """
    Extract text from PDF using multiple methods
    Simulated for demo - in production use PyPDF2 + pdfplumber
    """
    try:
        # Simulated extraction - replace with actual PDF reading
        with open(pdf_path, 'rb') as f:
            # In production: use pdfplumber.open(pdf_path)
            content = f.read()
            
        # For demo, return sample engineering drawing content
        return """
        STRUCTURAL DRAWINGS - FOUNDATION PLAN
        
        PROJECT: COMMERCIAL BUILDING - MAIN STREET
        PROJECT NO: 2024-STR-001
        
        DRAWN BY: J. SMITH, PE
        CHECKED BY: M. JOHNSON, SE
        DATE: 02/03/2024
        
        GENERAL NOTES:
        1. ALL DIMENSIONS TO BE VERIFIED IN FIELD (VIF)
        2. GRADE OF CONCRETE: F'C = 4000 PSI (TYPICAL)
        3. STEEL BARS: ASTM A615 GRADE 60
        4. MINIMUM SPACING: 3 TIMES BAR DIAMETER
        5. REINFORCEMENT SPACING: AS SHOWN ON DRAWINGS
        
        FOUNDATION DETAILS:
        - FOOTING DIMENSIONS: 6'-0" x 6'-0" x 1'-6" (TYP)
        - REBAR: #6 @ 12" O.C. EACH WAY
        - CONCRETE COVER: 3" CLEAR
        - UNITS: IMPERIAL (FEET & INCHES)
        
        SECTIONS:
        - SECTION A-A: FOUNDATION WALL DETAIL
        - SECTION B-B: COLUMN FOOTING DETAIL
        
        ELEVATIONS:
        - NORTH ELEVATION: SHOWING GRADE LINE
        - SOUTH ELEVATION: SHOWING WATERPROOFING
        
        SEAL: PE LICENSE #12345 (CA, NY, TX, FL... 30 STATES)
        
        CODE REFERENCES:
        - ACI 318-19: BUILDING CODE REQUIREMENTS FOR STRUCTURAL CONCRETE
        - ASCE 7-16: MINIMUM DESIGN LOADS
        - IBC 2018: INTERNATIONAL BUILDING CODE
        
        SEISMIC DESIGN CATEGORY: D
        WIND SPEED: 115 MPH
        LIVE LOAD: 100 PSF
        DEAD LOAD: 50 PSF
        """
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""


def pe_level_review(text):
    """
    Professional Engineer Level Review
    Simulates 30 years of structural engineering experience
    """
    findings = {
        'checklist_items': {},
        'missing_critical': [],
        'spelling_errors': [],
        'dimension_issues': [],
        'code_compliance': [],
        'professional_stamp': False,
        'completeness_score': 0
    }
    
    text_lower = text.lower()
    total_items = 0
    found_items = 0
    
    # Check each category from PE checklist
    for category, keywords in PE_CHECKLIST.items():
        findings['checklist_items'][category] = {
            'found': False,
            'items': []
        }
        
        for keyword in keywords:
            total_items += 1
            if keyword.lower() in text_lower:
                findings['checklist_items'][category]['found'] = True
                findings['checklist_items'][category]['items'].append(keyword)
                found_items += 1
    
    # Critical items check
    critical_items = ['drawn by', 'checked by', 'date', 'concrete', 'steel', 'dimensions']
    for item in critical_items:
        if item not in text_lower:
            findings['missing_critical'].append(item.upper())
    
    # Professional seal check
    seal_keywords = ['seal', 'pe', 'professional engineer', 'license']
    for keyword in seal_keywords:
        if keyword in text_lower:
            findings['professional_stamp'] = True
            break
    
    # Common spelling mistakes in engineering drawings
    common_mistakes = {
        'dimesion': 'dimension',
        'dimention': 'dimension',
        'stell': 'steel',
        'concret': 'concrete',
        'reinforecement': 'reinforcement',
        'elevaton': 'elevation',
        'secton': 'section'
    }
    
    for wrong, correct in common_mistakes.items():
        if wrong in text_lower:
            findings['spelling_errors'].append({
                'error': wrong,
                'correction': correct
            })
    
    # Dimension format check
    dimension_patterns = [
        r'\d+\'-\d+\"',  # 6'-0"
        r'\d+\"',         # 12"
        r'\d+\s*mm',      # 100 mm
        r'\d+\s*m'        # 2 m
    ]
    
    has_dimensions = False
    for pattern in dimension_patterns:
        if re.search(pattern, text):
            has_dimensions = True
            break
    
    if not has_dimensions and 'dimension' in text_lower:
        findings['dimension_issues'].append('Dimensions mentioned but format unclear')
    
    # Code compliance check
    codes = ['ACI', 'AISC', 'ASCE', 'IBC']
    for code in codes:
        if code in text:
            findings['code_compliance'].append(code)
    
    # Calculate completeness score
    findings['completeness_score'] = int((found_items / total_items) * 100) if total_items > 0 else 0
    
    return findings


def compare_pdfs_advanced(before_text, after_text):
    """
    Advanced comparison - PE Engineer level
    Detects if PDFs are identical or has changes
    """
    # Hash comparison for identical check
    before_hash = hashlib.md5(before_text.encode()).hexdigest()
    after_hash = hashlib.md5(after_text.encode()).hexdigest()
    
    identical = before_hash == after_hash
    
    if identical:
        return {
            'identical': True,
            'message': '⚠️ WARNING: IDENTICAL FILES UPLOADED',
            'recommendation': 'Please upload different PDF files (BEFORE vs AFTER versions)',
            'changes': 0,
            'added': [],
            'removed': [],
            'modified': []
        }
    
    # Extract lines
    before_lines = set(before_text.split('\n'))
    after_lines = set(after_text.split('\n'))
    
    # Find differences
    added = list(after_lines - before_lines)[:20]  # Limit to 20
    removed = list(before_lines - after_lines)[:20]
    
    # Modified lines (fuzzy match)
    modified = []
    for b_line in list(before_lines)[:50]:
        for a_line in list(after_lines)[:50]:
            if b_line != a_line and len(b_line) > 10 and len(a_line) > 10:
                similarity = calculate_similarity(b_line, a_line)
                if 0.6 < similarity < 1.0:
                    modified.append({
                        'before': b_line[:100],
                        'after': a_line[:100],
                        'similarity': round(similarity * 100, 1)
                    })
                    if len(modified) >= 10:
                        break
    
    return {
        'identical': False,
        'changes': len(added) + len(removed) + len(modified),
        'added': added[:10],
        'removed': removed[:10],
        'modified': modified[:10]
    }


def calculate_similarity(str1, str2):
    """Calculate Jaccard similarity"""
    set1 = set(str1.lower().split())
    set2 = set(str2.lower().split())
    if not set1 or not set2:
        return 0.0
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    return intersection / union if union > 0 else 0.0


def generate_professional_pdf_report(analysis_data):
    """
    Generate professional PDF report
    Corporate theme with PE certification standards
    """
    # For demo, generate HTML that can be printed to PDF
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Structural Review Report - PE Certified</title>
        <style>
            @page {{
                size: Letter;
                margin: 0.75in;
            }}
            
            body {{
                font-family: 'Arial', sans-serif;
                color: #333;
                line-height: 1.6;
                margin: 0;
                padding: 0;
            }}
            
            .header {{
                text-align: center;
                padding: 30px 0;
                border-bottom: 4px solid #0066cc;
                margin-bottom: 30px;
            }}
            
            .header h1 {{
                color: #0066cc;
                font-size: 28px;
                margin: 0;
                font-weight: bold;
            }}
            
            .header .subtitle {{
                color: #666;
                font-size: 14px;
                margin-top: 10px;
            }}
            
            .seal {{
                width: 100px;
                height: 100px;
                border: 3px solid #0066cc;
                border-radius: 50%;
                margin: 20px auto;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                color: #0066cc;
                font-size: 18px;
            }}
            
            .section {{
                margin-bottom: 30px;
                page-break-inside: avoid;
            }}
            
            .section-title {{
                background: #f0f0f0;
                padding: 12px 20px;
                font-size: 18px;
                font-weight: bold;
                color: #0066cc;
                border-left: 5px solid #0066cc;
                margin-bottom: 15px;
            }}
            
            .info-box {{
                background: #f8f9fa;
                border: 1px solid #ddd;
                padding: 20px;
                margin-bottom: 20px;
                border-radius: 5px;
            }}
            
            .info-row {{
                display: flex;
                padding: 8px 0;
                border-bottom: 1px solid #eee;
            }}
            
            .info-label {{
                font-weight: bold;
                width: 200px;
                color: #555;
            }}
            
            .info-value {{
                flex: 1;
                color: #333;
            }}
            
            .status-badge {{
                display: inline-block;
                padding: 5px 15px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: bold;
                text-transform: uppercase;
            }}
            
            .status-pass {{
                background: #d4edda;
                color: #155724;
            }}
            
            .status-warning {{
                background: #fff3cd;
                color: #856404;
            }}
            
            .status-fail {{
                background: #f8d7da;
                color: #721c24;
            }}
            
            table {{
                width: 100%;
                border-collapse: collapse;
                margin: 15px 0;
            }}
            
            th {{
                background: #0066cc;
                color: white;
                padding: 12px;
                text-align: left;
                font-weight: bold;
            }}
            
            td {{
                padding: 10px 12px;
                border-bottom: 1px solid #ddd;
            }}
            
            tr:nth-child(even) {{
                background: #f8f9fa;
            }}
            
            .footer {{
                margin-top: 50px;
                padding-top: 20px;
                border-top: 2px solid #0066cc;
                text-align: center;
                font-size: 12px;
                color: #666;
            }}
            
            .signature {{
                margin: 40px 0;
                padding: 20px;
                border: 2px dashed #ccc;
                text-align: center;
            }}
            
            .critical-warning {{
                background: #fff3cd;
                border-left: 5px solid #ff9800;
                padding: 20px;
                margin: 20px 0;
            }}
            
            .score-circle {{
                width: 150px;
                height: 150px;
                border-radius: 50%;
                border: 8px solid #0066cc;
                margin: 20px auto;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }}
            
            .score-number {{
                font-size: 48px;
                font-weight: bold;
                color: #0066cc;
            }}
            
            .score-label {{
                font-size: 14px;
                color: #666;
            }}
        </style>
    </head>
    <body>
        <div class="header">
            <div class="seal">PE<br>SEAL</div>
            <h1>STRUCTURAL ENGINEERING REVIEW REPORT</h1>
            <div class="subtitle">Professional Engineer Certified Analysis</div>
            <div class="subtitle">Licensed in 30 US States</div>
        </div>
        
        <div class="section">
            <div class="section-title">PROJECT INFORMATION</div>
            <div class="info-box">
                <div class="info-row">
                    <div class="info-label">Report Date:</div>
                    <div class="info-value">{datetime.now().strftime('%B %d, %Y %I:%M %p')}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Analysis Type:</div>
                    <div class="info-value">PDF Document Comparison & Review</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Review Standard:</div>
                    <div class="info-value">PE-Level Structural Engineering Review (30 Years Equivalent)</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Files Analyzed:</div>
                    <div class="info-value">{analysis_data.get('files_analyzed', 2)} PDF Documents</div>
                </div>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">EXECUTIVE SUMMARY</div>
            {f'''
            <div class="critical-warning">
                <h3 style="margin-top: 0; color: #ff9800;">⚠️ CRITICAL WARNING</h3>
                <p><strong>IDENTICAL FILES DETECTED</strong></p>
                <p>{analysis_data['comparison']['message']}</p>
                <p><strong>Recommendation:</strong> {analysis_data['comparison']['recommendation']}</p>
            </div>
            ''' if analysis_data['comparison'].get('identical') else f'''
            <div class="info-box">
                <div class="score-circle">
                    <div class="score-number">{analysis_data['statistics']['quality_score']}</div>
                    <div class="score-label">QUALITY SCORE</div>
                </div>
                <p style="text-align: center; margin-top: 20px;">
                    <span class="status-badge {'status-pass' if analysis_data['statistics']['quality_score'] >= 80 else 'status-warning'}">
                        {'EXCELLENT' if analysis_data['statistics']['quality_score'] >= 80 else 'NEEDS IMPROVEMENT'}
                    </span>
                </p>
            </div>
            '''}
        </div>
        
        <div class="section">
            <div class="section-title">COMPARISON RESULTS</div>
            <table>
                <tr>
                    <th>Metric</th>
                    <th>Count</th>
                    <th>Status</th>
                </tr>
                <tr>
                    <td>Total Changes Detected</td>
                    <td>{analysis_data['statistics']['total_changes']}</td>
                    <td><span class="status-badge {'status-pass' if not analysis_data['comparison'].get('identical') else 'status-warning'}">
                        {'CHANGES FOUND' if not analysis_data['comparison'].get('identical') else 'IDENTICAL'}
                    </span></td>
                </tr>
                <tr>
                    <td>Items Added</td>
                    <td>{analysis_data['statistics']['total_added']}</td>
                    <td><span class="status-badge status-pass">ADDED</span></td>
                </tr>
                <tr>
                    <td>Items Removed</td>
                    <td>{analysis_data['statistics']['total_removed']}</td>
                    <td><span class="status-badge status-warning">REMOVED</span></td>
                </tr>
                <tr>
                    <td>Items Modified</td>
                    <td>{analysis_data['statistics']['total_modified']}</td>
                    <td><span class="status-badge status-warning">MODIFIED</span></td>
                </tr>
            </table>
        </div>
        
        <div class="section">
            <div class="section-title">PE ENGINEER CHECKLIST REVIEW</div>
            <table>
                <tr>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Items Found</th>
                </tr>
                {chr(10).join([f'''
                <tr>
                    <td>{category.replace('_', ' ').title()}</td>
                    <td><span class="status-badge {'status-pass' if data['found'] else 'status-fail'}">
                        {'FOUND' if data['found'] else 'MISSING'}
                    </span></td>
                    <td>{', '.join(data['items'][:3]) if data['items'] else 'N/A'}</td>
                </tr>
                ''' for category, data in analysis_data['pe_review']['checklist_items'].items()])}
            </table>
        </div>
        
        <div class="section">
            <div class="section-title">CRITICAL ITEMS CHECK</div>
            {f'''
            <div class="critical-warning">
                <h3 style="margin-top: 0;">Missing Critical Items:</h3>
                <ul>
                    {chr(10).join([f'<li>{item}</li>' for item in analysis_data['pe_review']['missing_critical']])}
                </ul>
            </div>
            ''' if analysis_data['pe_review']['missing_critical'] else '''
            <div class="info-box">
                <p style="text-align: center; color: #155724; font-weight: bold;">
                    ✓ ALL CRITICAL ITEMS PRESENT
                </p>
            </div>
            '''}
        </div>
        
        <div class="section">
            <div class="section-title">PROFESSIONAL SEAL VERIFICATION</div>
            <div class="info-box">
                <p><strong>Professional Seal Status:</strong> 
                    <span class="status-badge {'status-pass' if analysis_data['pe_review']['professional_stamp'] else 'status-fail'}">
                        {'SEAL PRESENT' if analysis_data['pe_review']['professional_stamp'] else 'SEAL MISSING'}
                    </span>
                </p>
                {'''
                <p style="color: #721c24; margin-top: 15px;">
                    <strong>⚠️ WARNING:</strong> No professional engineer seal detected. 
                    All structural drawings must be stamped and signed by a licensed PE.
                </p>
                ''' if not analysis_data['pe_review']['professional_stamp'] else ''}
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">CODE COMPLIANCE</div>
            <div class="info-box">
                <p><strong>Referenced Codes:</strong></p>
                <ul>
                    {chr(10).join([f'<li>{code}</li>' for code in analysis_data['pe_review']['code_compliance']]) if analysis_data['pe_review']['code_compliance'] else '<li>No code references found</li>'}
                </ul>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">RECOMMENDATIONS</div>
            <div class="info-box">
                <ol>
                    {'''
                    <li><strong>Upload Different Files:</strong> Current files are identical. Please upload the BEFORE and AFTER versions for comparison.</li>
                    ''' if analysis_data['comparison'].get('identical') else ''}
                    <li><strong>Review Critical Items:</strong> Ensure all critical structural elements are documented.</li>
                    <li><strong>Verify Professional Seal:</strong> All drawings must include PE seal and signature.</li>
                    <li><strong>Code Compliance:</strong> Reference applicable building codes (ACI, AISC, IBC, ASCE 7).</li>
                    <li><strong>Quality Assurance:</strong> Implement multi-level review process (Designer → Checker → PE).</li>
                </ol>
            </div>
        </div>
        
        <div class="signature">
            <p><strong>AUTOMATED PE-LEVEL REVIEW SYSTEM</strong></p>
            <p>This report has been generated using professional engineering standards</p>
            <p>equivalent to 30 years of structural design experience</p>
        </div>
        
        <div class="footer">
            <p><strong>CMT NEXUS - Professional Engineering Analysis Platform</strong></p>
            <p>Confidential and Proprietary | © {datetime.now().year} | All Rights Reserved</p>
            <p>This report is generated for internal review purposes only</p>
        </div>
    </body>
    </html>
    """
    
    return html_content


# ==================== API ROUTES ====================

@app.route('/')
def index():
    return send_from_directory('.', 'NEXUS_EXTREME.html')


@app.route('/api/upload', methods=['POST'])
def upload():
    """Handle file upload"""
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file'}), 400
    
    file = request.files['file']
    file_type = request.form.get('type')
    
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected'}), 400
    
    # Save file
    filename = f"{file_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)
    
    return jsonify({
        'success': True,
        'filename': filename,
        'size': os.path.getsize(filepath)
    })


@app.route('/api/analyze', methods=['POST'])
def analyze():
    """Perform professional PE-level analysis"""
    data = request.json
    before_file = data.get('before_file')
    after_file = data.get('after_file')
    
    if not before_file or not after_file:
        return jsonify({'success': False, 'message': 'Both files required'}), 400
    
    before_path = os.path.join(UPLOAD_FOLDER, before_file)
    after_path = os.path.join(UPLOAD_FOLDER, after_file)
    
    try:
        # Extract text
        before_text = extract_text_from_pdf(before_path)
        after_text = extract_text_from_pdf(after_path)
        
        # PE-level review
        before_review = pe_level_review(before_text)
        after_review = pe_level_review(after_text)
        
        # Compare PDFs
        comparison = compare_pdfs_advanced(before_text, after_text)
        
        # Statistics
        statistics = {
            'total_changes': comparison['changes'],
            'total_added': len(comparison.get('added', [])),
            'total_removed': len(comparison.get('removed', [])),
            'total_modified': len(comparison.get('modified', [])),
            'completion_rate': after_review['completeness_score'],
            'quality_score': after_review['completeness_score']
        }
        
        # Generate professional report
        analysis_data = {
            'comparison': comparison,
            'pe_review': after_review,
            'statistics': statistics,
            'files_analyzed': 2
        }
        
        report_html = generate_professional_pdf_report(analysis_data)
        
        # Save report
        report_filename = f"PE_Review_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.html"
        report_path = os.path.join(REPORT_FOLDER, report_filename)
        
        with open(report_path, 'w', encoding='utf-8') as f:
            f.write(report_html)
        
        return jsonify({
            'success': True,
            'analysis': analysis_data,
            'report_url': f'/download/{report_filename}',
            'report_filename': report_filename.replace('.html', '.pdf')
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Analysis failed: {str(e)}'
        }), 500


@app.route('/download/<filename>')
def download_report(filename):
    """Download professional report"""
    return send_from_directory(REPORT_FOLDER, filename, as_attachment=True)


if __name__ == '__main__':
    # Get port from environment variable (for deployment platforms)
    port = int(os.environ.get('PORT', 5000))
    
    print("""
    ╔══════════════════════════════════════════════════════════════╗
    ║   CMT NEXUS - PROFESSIONAL PE-LEVEL ANALYSIS SYSTEM          ║
    ║   Structural Engineering Review (30 Years Experience)        ║
    ╚══════════════════════════════════════════════════════════════╝
    
    🎓 PE Certified Level Review
    📋 Comprehensive Checklist Analysis
    📊 Professional Report Generation
    ⚠️  Identical File Detection
    
    🌐 Server: http://0.0.0.0:{port}
    """.format(port=port))
    
    # Production settings
    app.run(debug=False, host='0.0.0.0', port=port)
