const fs = require('fs');
const commentExtractor = require('../utils/commentExtractor');
const pdfService = require('./pdfService');

class AnalysisService {
  // Perform analysis on before and after files
  async analyzeFiles(beforeFilePath, afterFilePath, user) {
    try {
      // Read file contents
      const beforeContent = fs.readFileSync(beforeFilePath, 'utf-8');
      const afterContent = fs.readFileSync(afterFilePath, 'utf-8');

      // Extract comments
      const beforeComments = commentExtractor.extractComments(beforeContent);
      const afterComments = commentExtractor.extractComments(afterContent);

      // Compare comments
      const comparison = commentExtractor.compareComments(beforeComments, afterComments);

      // Get file stats
      const beforeStats = fs.statSync(beforeFilePath);
      const afterStats = fs.statSync(afterFilePath);

      // Prepare analysis data
      const analysisData = {
        user,
        beforeFile: {
          filename: beforeFilePath.split('/').pop(),
          size: beforeStats.size,
          uploadDate: beforeStats.mtime
        },
        afterFile: {
          filename: afterFilePath.split('/').pop(),
          size: afterStats.size,
          uploadDate: afterStats.mtime
        },
        analysis: {
          beforeCount: beforeComments.length,
          afterCount: afterComments.length,
          added: comparison.added,
          removed: comparison.removed,
          modified: comparison.modified,
          unchanged: comparison.unchanged,
          missing: comparison.missing
        },
        timestamp: new Date().toISOString()
      };

      // Generate PDF report
      const pdfResult = await pdfService.generateReport(analysisData);

      return {
        success: true,
        analysis: analysisData.analysis,
        report: pdfResult
      };

    } catch (error) {
      console.error('Analysis error:', error);
      throw error;
    }
  }

  // Get analysis statistics
  getStatistics(analysis) {
    return {
      totalBefore: analysis.beforeCount,
      totalAfter: analysis.afterCount,
      changesCount: analysis.added.length + analysis.removed.length + analysis.modified.length,
      completionRate: this.calculateCompletionRate(analysis),
      qualityScore: this.calculateQualityScore(analysis)
    };
  }

  // Calculate completion rate
  calculateCompletionRate(analysis) {
    const total = analysis.afterCount;
    const incomplete = analysis.missing.length;
    
    if (total === 0) return 100;
    
    return Math.round(((total - incomplete) / total) * 100);
  }

  // Calculate quality score
  calculateQualityScore(analysis) {
    let score = 100;
    
    // Deduct points for removed comments
    score -= analysis.removed.length * 5;
    
    // Deduct points for missing/incomplete comments
    score -= analysis.missing.length * 10;
    
    // Add points for added comments
    score += Math.min(analysis.added.length * 2, 20);
    
    return Math.max(0, Math.min(100, score));
  }
}

module.exports = new AnalysisService();
