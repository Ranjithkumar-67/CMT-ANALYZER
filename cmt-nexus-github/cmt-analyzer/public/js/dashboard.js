// Dashboard functionality

let currentUser = null;
let beforeFile = null;
let afterFile = null;
let analysisResult = null;

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    checkAuth();

    // Initialize event listeners
    initializeEventListeners();
});

// Check if user is authenticated
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/session');
        const data = await response.json();

        if (!data.authenticated) {
            window.location.href = '/login.html';
            return;
        }

        currentUser = data.user;
        document.getElementById('userName').textContent = currentUser.fullName;

        // Check for uploaded files
        await checkUploadStatus();

    } catch (error) {
        console.error('Auth check error:', error);
        window.location.href = '/login.html';
    }
}

// Check upload status
async function checkUploadStatus() {
    try {
        const response = await fetch('/api/upload/status');
        const data = await response.json();

        if (data.beforeFile) {
            displayFile('before', data.beforeFile);
            beforeFile = data.beforeFile;
        }

        if (data.afterFile) {
            displayFile('after', data.afterFile);
            afterFile = data.afterFile;
        }

        updateAnalyzeButton();

    } catch (error) {
        console.error('Upload status check error:', error);
    }
}

// Initialize event listeners
function initializeEventListeners() {
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Before file upload
    const beforeUploadArea = document.getElementById('beforeUploadArea');
    const beforeFileInput = document.getElementById('beforeFileInput');
    
    beforeUploadArea.addEventListener('click', () => beforeFileInput.click());
    beforeFileInput.addEventListener('change', (e) => handleFileSelect(e, 'before'));
    
    // Drag and drop for before file
    beforeUploadArea.addEventListener('dragover', handleDragOver);
    beforeUploadArea.addEventListener('drop', (e) => handleDrop(e, 'before'));

    // After file upload
    const afterUploadArea = document.getElementById('afterUploadArea');
    const afterFileInput = document.getElementById('afterFileInput');
    
    afterUploadArea.addEventListener('click', () => afterFileInput.click());
    afterFileInput.addEventListener('change', (e) => handleFileSelect(e, 'after'));
    
    // Drag and drop for after file
    afterUploadArea.addEventListener('dragover', handleDragOver);
    afterUploadArea.addEventListener('drop', (e) => handleDrop(e, 'after'));

    // Remove file buttons
    document.getElementById('removeBeforeBtn').addEventListener('click', () => removeFile('before'));
    document.getElementById('removeAfterBtn').addEventListener('click', () => removeFile('after'));

    // Analyze button
    document.getElementById('analyzeBtn').addEventListener('click', handleAnalyze);

    // Download report button
    document.getElementById('downloadReportBtn').addEventListener('click', handleDownloadReport);
}

// Handle file selection
async function handleFileSelect(event, type) {
    const file = event.target.files[0];
    if (file) {
        await uploadFile(file, type);
    }
}

// Handle drag over
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
}

// Handle drop
async function handleDrop(e, type) {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files[0];
    if (file) {
        await uploadFile(file, type);
    }
}

// Upload file
async function uploadFile(file, type) {
    const formData = new FormData();
    formData.append('file', file);

    try {
        showAlert('Uploading file...', 'info');

        const response = await fetch(`/api/upload/${type}`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showAlert(`${type === 'before' ? 'Before' : 'After'} file uploaded successfully`, 'success');
            
            if (type === 'before') {
                beforeFile = data.file;
            } else {
                afterFile = data.file;
            }

            displayFile(type, data.file);
            updateAnalyzeButton();
        } else {
            showAlert(data.message || 'Upload failed', 'error');
        }

    } catch (error) {
        console.error('Upload error:', error);
        showAlert('Error uploading file', 'error');
    }
}

// Display uploaded file
function displayFile(type, file) {
    const uploadArea = document.getElementById(`${type}UploadArea`);
    const fileDisplay = document.getElementById(`${type}FileDisplay`);
    const fileName = document.getElementById(`${type}FileName`);
    const fileSize = document.getElementById(`${type}FileSize`);

    uploadArea.style.display = 'none';
    fileDisplay.style.display = 'flex';
    fileName.textContent = file.originalname || file.filename;
    fileSize.textContent = formatFileSize(file.size);
}

// Remove file
async function removeFile(type) {
    try {
        const response = await fetch(`/api/upload/file/${type}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            if (type === 'before') {
                beforeFile = null;
            } else {
                afterFile = null;
            }

            const uploadArea = document.getElementById(`${type}UploadArea`);
            const fileDisplay = document.getElementById(`${type}FileDisplay`);
            const fileInput = document.getElementById(`${type}FileInput`);

            uploadArea.style.display = 'block';
            fileDisplay.style.display = 'none';
            fileInput.value = '';

            updateAnalyzeButton();
            showAlert('File removed', 'info');
        }

    } catch (error) {
        console.error('Remove error:', error);
        showAlert('Error removing file', 'error');
    }
}

// Update analyze button state
function updateAnalyzeButton() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    analyzeBtn.disabled = !beforeFile || !afterFile;
}

// Handle analyze
async function handleAnalyze() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const btnText = analyzeBtn.querySelector('span');
    const spinner = analyzeBtn.querySelector('.spinner');

    try {
        // Show loading state
        analyzeBtn.disabled = true;
        btnText.textContent = 'Analyzing...';
        spinner.style.display = 'block';

        const response = await fetch('/api/analysis/start', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            analysisResult = data;
            displayResults(data);
            showAlert('Analysis completed successfully!', 'success');
        } else {
            showAlert(data.message || 'Analysis failed', 'error');
        }

    } catch (error) {
        console.error('Analysis error:', error);
        showAlert('Error during analysis', 'error');
    } finally {
        // Reset button state
        analyzeBtn.disabled = false;
        btnText.textContent = 'Start Analysis';
        spinner.style.display = 'none';
    }
}

// Display analysis results with animations
function displayResults(data) {
    const resultsSection = document.getElementById('resultsSection');
    
    // Smooth scroll to results before showing
    resultsSection.style.display = 'block';
    resultsSection.style.opacity = '0';
    resultsSection.style.transform = 'translateY(30px)';
    
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        setTimeout(() => {
            resultsSection.style.transition = 'all 0.6s ease-out';
            resultsSection.style.opacity = '1';
            resultsSection.style.transform = 'translateY(0)';
        }, 300);
    }, 100);

    // Update statistics with counter animation
    animateCounter('totalChanges', 0, data.statistics.changesCount, 1000);
    animateCounter('completionRate', 0, data.statistics.completionRate, 1000, '%');
    animateCounter('qualityScore', 0, data.statistics.qualityScore, 1000);

    // Update summary table with staggered animation
    const summaryTableBody = document.getElementById('summaryTableBody');
    summaryTableBody.innerHTML = `
        <tr style="animation: fadeInUp 0.5s ease-out 0.1s both;">
            <td><strong>Total Comments</strong></td>
            <td>${data.analysis.beforeCount}</td>
            <td>${data.analysis.afterCount}</td>
            <td>${getChangeIndicator(data.analysis.afterCount - data.analysis.beforeCount)}</td>
        </tr>
        <tr style="animation: fadeInUp 0.5s ease-out 0.2s both;">
            <td><strong>Added Comments</strong></td>
            <td>-</td>
            <td>${data.analysis.added.length}</td>
            <td><span class="badge badge-success">+${data.analysis.added.length}</span></td>
        </tr>
        <tr style="animation: fadeInUp 0.5s ease-out 0.3s both;">
            <td><strong>Removed Comments</strong></td>
            <td>-</td>
            <td>-</td>
            <td><span class="badge badge-danger">-${data.analysis.removed.length}</span></td>
        </tr>
        <tr style="animation: fadeInUp 0.5s ease-out 0.4s both;">
            <td><strong>Modified Comments</strong></td>
            <td>-</td>
            <td>-</td>
            <td><span class="badge badge-warning">${data.analysis.modified.length}</span></td>
        </tr>
        <tr style="animation: fadeInUp 0.5s ease-out 0.5s both;">
            <td><strong>Missing/Incomplete</strong></td>
            <td>-</td>
            <td>${data.analysis.missing.length}</td>
            <td>${data.analysis.missing.length > 0 ? '<span class="badge badge-danger">⚠️ ' + data.analysis.missing.length + '</span>' : '✓'}</td>
        </tr>
    `;

    // Store report URL
    if (data.report && data.report.url) {
        document.getElementById('downloadReportBtn').dataset.reportUrl = data.report.url;
        document.getElementById('downloadReportBtn').dataset.reportFilename = data.report.filename;
    }
}

// Animate counter from start to end
function animateCounter(elementId, start, end, duration, suffix = '') {
    const element = document.getElementById(elementId);
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (end - start) * easeOutQuart);
        
        element.textContent = current + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = end + suffix;
        }
    }
    
    requestAnimationFrame(update);
}

// Get change indicator
function getChangeIndicator(change) {
    if (change > 0) {
        return `<span class="badge badge-success">+${change}</span>`;
    } else if (change < 0) {
        return `<span class="badge badge-danger">${change}</span>`;
    } else {
        return '<span class="badge">No change</span>';
    }
}

// Handle download report
function handleDownloadReport() {
    const btn = document.getElementById('downloadReportBtn');
    const reportUrl = btn.dataset.reportUrl;
    const reportFilename = btn.dataset.reportFilename;

    if (reportUrl) {
        // Create a temporary link and trigger download
        const link = document.createElement('a');
        link.href = reportUrl;
        link.download = reportFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showAlert('Report downloaded successfully!', 'success');
    }
}

// Handle logout
async function handleLogout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            window.location.href = '/login.html';
        }

    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/login.html';
    }
}

// Show alert with animations
function showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alertContainer');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    
    const messageSpan = document.createElement('span');
    messageSpan.textContent = message;
    alert.appendChild(messageSpan);

    alertContainer.appendChild(alert);

    // Auto remove after 5 seconds with animation
    setTimeout(() => {
        alert.style.animation = 'slideOutRight 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        setTimeout(() => alert.remove(), 500);
    }, 5000);
    
    // Add celebration effect for success messages
    if (type === 'success' && message.includes('completed')) {
        createConfetti();
    }
}

// Create confetti celebration effect
function createConfetti() {
    const colors = ['#667eea', '#764ba2', '#f5576c', '#00f2fe', '#fee140'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = '-10px';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.opacity = '1';
        confetti.style.zIndex = '10001';
        confetti.style.pointerEvents = 'none';
        
        document.body.appendChild(confetti);
        
        const duration = Math.random() * 3 + 2;
        const xMovement = (Math.random() - 0.5) * 100;
        
        confetti.animate([
            { 
                transform: 'translateY(0) translateX(0) rotate(0deg)',
                opacity: 1
            },
            { 
                transform: `translateY(${window.innerHeight}px) translateX(${xMovement}px) rotate(${Math.random() * 360}deg)`,
                opacity: 0
            }
        ], {
            duration: duration * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        }).onfinish = () => confetti.remove();
    }
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
