// Extract comments from source code files

class CommentExtractor {
  constructor() {
    // Comment patterns for different languages
    this.patterns = {
      singleLine: [
        /\/\/(.*)$/gm,        // C-style: // comment
        /#(.*)$/gm,           // Python/Shell: # comment
        /--(.*)$/gm,          // SQL/Lua: -- comment
      ],
      multiLine: [
        /\/\*[\s\S]*?\*\//g,  // C-style: /* comment */
        /<!--[\s\S]*?-->/g,   // HTML: <!-- comment -->
        /'''[\s\S]*?'''/g,    // Python: ''' comment '''
        /"""[\s\S]*?"""/g,    // Python: """ comment """
      ]
    };
  }

  // Extract all comments from file content
  extractComments(content) {
    const comments = [];
    const lines = content.split('\n');
    let lineNumber = 0;

    // Track multi-line comment state
    let inMultiLineComment = false;
    let multiLineStart = 0;
    let multiLineContent = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      lineNumber = i + 1;

      // Check for single-line comments
      const singleLineMatch = this.extractSingleLineComments(line, lineNumber);
      if (singleLineMatch.length > 0) {
        comments.push(...singleLineMatch);
      }

      // Check for multi-line comments
      const multiLineResult = this.checkMultiLineComment(line, lineNumber, inMultiLineComment, multiLineStart, multiLineContent);
      
      if (multiLineResult.found) {
        comments.push(multiLineResult.comment);
        inMultiLineComment = false;
        multiLineContent = '';
      } else if (multiLineResult.inProgress) {
        inMultiLineComment = true;
        multiLineStart = multiLineResult.start;
        multiLineContent = multiLineResult.content;
      } else {
        inMultiLineComment = false;
      }
    }

    return comments;
  }

  // Extract single-line comments
  extractSingleLineComments(line, lineNumber) {
    const comments = [];

    // C-style single line comment
    const cStyleMatch = line.match(/\/\/(.*)$/);
    if (cStyleMatch) {
      comments.push({
        type: 'single',
        line: lineNumber,
        content: cStyleMatch[1].trim(),
        raw: cStyleMatch[0]
      });
    }

    // Python/Shell style comment
    const pythonMatch = line.match(/#(.*)$/);
    if (pythonMatch && !cStyleMatch) {
      comments.push({
        type: 'single',
        line: lineNumber,
        content: pythonMatch[1].trim(),
        raw: pythonMatch[0]
      });
    }

    // SQL/Lua style comment
    const sqlMatch = line.match(/--(.*)$/);
    if (sqlMatch && !cStyleMatch && !pythonMatch) {
      comments.push({
        type: 'single',
        line: lineNumber,
        content: sqlMatch[1].trim(),
        raw: sqlMatch[0]
      });
    }

    return comments;
  }

  // Check for multi-line comments
  checkMultiLineComment(line, lineNumber, inComment, startLine, content) {
    // C-style multi-line comment
    const startMatch = line.match(/\/\*/);
    const endMatch = line.match(/\*\//);

    if (startMatch && endMatch) {
      // Complete comment on one line
      const commentContent = line.match(/\/\*([\s\S]*?)\*\//);
      if (commentContent) {
        return {
          found: true,
          comment: {
            type: 'multi',
            line: `${lineNumber}-${lineNumber}`,
            content: commentContent[1].trim(),
            raw: commentContent[0]
          }
        };
      }
    } else if (startMatch && !inComment) {
      // Start of multi-line comment
      const commentContent = line.substring(line.indexOf('/*') + 2);
      return {
        inProgress: true,
        start: lineNumber,
        content: commentContent
      };
    } else if (endMatch && inComment) {
      // End of multi-line comment
      const endContent = line.substring(0, line.indexOf('*/'));
      return {
        found: true,
        comment: {
          type: 'multi',
          line: `${startLine}-${lineNumber}`,
          content: (content + '\n' + endContent).trim(),
          raw: `/* ${content + '\n' + endContent} */`
        }
      };
    } else if (inComment) {
      // Continue multi-line comment
      return {
        inProgress: true,
        start: startLine,
        content: content + '\n' + line
      };
    }

    // HTML comments
    const htmlStartMatch = line.match(/<!--/);
    const htmlEndMatch = line.match(/-->/);

    if (htmlStartMatch && htmlEndMatch) {
      const commentContent = line.match(/<!--([\s\S]*?)-->/);
      if (commentContent) {
        return {
          found: true,
          comment: {
            type: 'multi',
            line: `${lineNumber}-${lineNumber}`,
            content: commentContent[1].trim(),
            raw: commentContent[0]
          }
        };
      }
    }

    return { found: false };
  }

  // Compare two sets of comments
  compareComments(beforeComments, afterComments) {
    const results = {
      added: [],
      removed: [],
      modified: [],
      unchanged: [],
      missing: []
    };

    // Create maps for easier comparison
    const beforeMap = new Map();
    const afterMap = new Map();

    beforeComments.forEach(comment => {
      const key = `${comment.line}:${comment.type}`;
      beforeMap.set(key, comment);
    });

    afterComments.forEach(comment => {
      const key = `${comment.line}:${comment.type}`;
      afterMap.set(key, comment);
    });

    // Find removed comments
    beforeComments.forEach(comment => {
      const found = afterComments.find(c => 
        c.content === comment.content && c.type === comment.type
      );
      if (!found) {
        results.removed.push(comment);
      }
    });

    // Find added comments
    afterComments.forEach(comment => {
      const found = beforeComments.find(c => 
        c.content === comment.content && c.type === comment.type
      );
      if (!found) {
        results.added.push(comment);
      }
    });

    // Find modified and unchanged
    beforeComments.forEach(beforeComment => {
      afterComments.forEach(afterComment => {
        if (beforeComment.line === afterComment.line && beforeComment.type === afterComment.type) {
          if (beforeComment.content !== afterComment.content) {
            results.modified.push({
              before: beforeComment,
              after: afterComment
            });
          } else {
            results.unchanged.push(beforeComment);
          }
        }
      });
    });

    // Detect missing or incomplete comments
    afterComments.forEach(comment => {
      if (comment.content.length < 3 || comment.content === 'TODO' || comment.content === 'FIXME') {
        results.missing.push({
          ...comment,
          reason: 'Incomplete or placeholder comment'
        });
      }
    });

    return results;
  }
}

module.exports = new CommentExtractor();
