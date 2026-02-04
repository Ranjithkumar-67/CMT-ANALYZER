# Contributing to CMT Analyzer

Thank you for your interest in contributing to CMT Analyzer! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/cmt-analyzer.git`
3. Create a new branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes thoroughly
6. Commit your changes: `git commit -m 'Add some feature'`
7. Push to your fork: `git push origin feature/your-feature-name`
8. Submit a pull request

## Development Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Run linter
npm run lint
```

## Code Style Guidelines

### JavaScript
- Use ES6+ features
- Follow consistent indentation (2 spaces)
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### CSS
- Use BEM naming convention when applicable
- Group related properties
- Use CSS variables for colors and common values
- Maintain mobile-first responsive design

### HTML
- Use semantic HTML5 elements
- Ensure accessibility (ARIA labels, alt text, etc.)
- Keep markup clean and well-indented

## Commit Message Guidelines

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues and pull requests when relevant

Examples:
```
Add user authentication feature
Fix PDF generation bug for large files
Update documentation for API endpoints
```

## Pull Request Process

1. Update the README.md with details of changes if applicable
2. Update the documentation if you're changing functionality
3. Ensure all tests pass
4. Request review from maintainers
5. Address any feedback from reviewers

## Testing

- Write unit tests for new features
- Ensure existing tests pass
- Test edge cases and error scenarios
- Test on different browsers and devices

## Reporting Bugs

When reporting bugs, please include:

- Clear description of the issue
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots if applicable
- Environment details (OS, browser, Node.js version)

## Suggesting Enhancements

When suggesting enhancements, please include:

- Clear description of the enhancement
- Use case and benefits
- Possible implementation approach
- Any potential drawbacks

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Accept constructive criticism gracefully
- Focus on what's best for the project
- Show empathy towards other contributors

## Questions?

Feel free to open an issue for questions or join our community discussions.

Thank you for contributing to CMT Analyzer! 🎉
