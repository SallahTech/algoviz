# Contributing to AlgoViz

Thank you for your interest in contributing to AlgoViz! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect different viewpoints and experiences

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/algoviz.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes: `npm test`
6. Commit: `git commit -m "Add your feature"`
7. Push: `git push origin feature/your-feature-name`
8. Open a Pull Request

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow ESLint rules (run `npm run lint`)
- Use meaningful variable and function names
- Add JSDoc comments for public functions
- Keep functions small and focused

### Testing

- Write tests for new algorithms
- Test edge cases (empty grid, no path, etc.)
- Maintain or improve test coverage
- Run tests before committing: `npm test`

### Commit Messages

Use clear, descriptive commit messages:

```
feat: Add bidirectional search algorithm
fix: Fix grid resize issue
docs: Update README with new features
refactor: Simplify algorithm generator
test: Add tests for A* algorithm
```

### Pull Request Process

1. Update README.md if needed
2. Add tests for new features
3. Ensure all tests pass
4. Update documentation
5. Request review from maintainers

## Areas for Contribution

### Algorithms
- Implement new pathfinding algorithms
- Optimize existing algorithms
- Add support for different graph types

### UI/UX
- Improve accessibility
- Add new visualization features
- Enhance mobile experience

### Documentation
- Improve code comments
- Add usage examples
- Create tutorials

### Testing
- Add more test cases
- Improve test coverage
- Add integration tests

## Questions?

Open an issue or contact the maintainers.

Thank you for contributing! 🎉

