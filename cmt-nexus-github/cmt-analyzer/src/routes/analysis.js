const express = require('express');
const router = express.Router();
const path = require('path');
const { requireAuth } = require('./auth');
const analysisService = require('../services/analysisService');

// Start analysis
router.post('/start', requireAuth, async (req, res) => {
  try {
    // Check if both files are uploaded
    if (!req.session.beforeFile || !req.session.afterFile) {
      return res.status(400).json({
        success: false,
        message: 'Both before and after files are required'
      });
    }

    const beforeFilePath = req.session.beforeFile.path;
    const afterFilePath = req.session.afterFile.path;
    const user = req.session.user;

    // Perform analysis
    const result = await analysisService.analyzeFiles(
      beforeFilePath,
      afterFilePath,
      user
    );

    // Store analysis result in session
    req.session.lastAnalysis = {
      ...result,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Analysis completed successfully',
      analysis: result.analysis,
      report: result.report,
      statistics: analysisService.getStatistics(result.analysis)
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during analysis',
      error: error.message
    });
  }
});

// Get last analysis
router.get('/last', requireAuth, (req, res) => {
  if (req.session.lastAnalysis) {
    res.json({
      success: true,
      analysis: req.session.lastAnalysis
    });
  } else {
    res.status(404).json({
      success: false,
      message: 'No analysis found'
    });
  }
});

// Download report
router.get('/report/:filename', requireAuth, (req, res) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(__dirname, '../../reports', filename);

    // Security check - ensure filename doesn't contain path traversal
    if (filename.includes('..') || filename.includes('/')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid filename'
      });
    }

    // Check if file exists
    const fs = require('fs');
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Send file
    res.download(filepath, filename, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({
          success: false,
          message: 'Error downloading report'
        });
      }
    });

  } catch (error) {
    console.error('Report download error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading report'
    });
  }
});

// Get analysis history
router.get('/history', requireAuth, (req, res) => {
  // In a production app, this would fetch from a database
  // For now, return the last analysis from session
  const history = [];
  
  if (req.session.lastAnalysis) {
    history.push({
      timestamp: req.session.lastAnalysis.timestamp,
      beforeFile: req.session.beforeFile.originalname,
      afterFile: req.session.afterFile.originalname,
      report: req.session.lastAnalysis.report
    });
  }

  res.json({
    success: true,
    history
  });
});

module.exports = router;
