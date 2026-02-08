# AGENTS.md

This document provides guidelines and commands for agentic coding agents working in this repository.

## Development Commands

### Package Management

- **Node.js/JavaScript**: `npm install` to install dependencies
- **Python**: `pip install -r requirements.txt` to install dependencies
- **Rust**: `cargo build` to build the project
- **Go**: `go mod tidy` to manage dependencies

### Building

- **JavaScript/TypeScript**: `npm run build` or `tsc`
- **Python**: `python -m build` or `python setup.py build`
- **Rust**: `cargo build --release`
- **Go**: `go build`

### Linting

- **JavaScript/TypeScript**: `npm run lint`, `eslint .`, `prettier --write .`
- **Python**: `ruff check .`, `black .`, `flake8 .`
- **Rust**: `cargo clippy`, `cargo fmt`
- **Go**: `golangci-lint run`, `go fmt ./...`

### Testing

- **Run all tests**: `npm test`, `python -m pytest`, `cargo test`, `go test ./...`
- **Run single test**:
  - JavaScript: `npm test -- --testNamePattern="specific test name"`
  - Python: `pytest path/to/test_file.py::test_function`
  - Rust: `cargo test test_name`
  - Go: `go test -run TestSpecificFunction ./path/to/package`

### Development Server

- **JavaScript/TypeScript**: `npm run dev`, `npm start`
- **Python**: `python main.py`, `flask run`, `django runserver`
- **Rust**: `cargo run`
- **Go**: `go run main.go`

## Code Style Guidelines

### Import Organization

- Place imports at the top of files, grouped by type:
  1. Standard library imports
  2. Third-party library imports
  3. Local/project imports
- Use alphabetical ordering within each group
- Remove unused imports
- For JavaScript/TypeScript, use ES6 import syntax (`import { x } from 'module'`)

### Formatting

- Use consistent indentation (2 spaces for JavaScript/TypeScript, 4 for Python)
- Follow language-specific formatting tools (Prettier for JS/TS, Black for Python, rustfmt for Rust, gofmt for Go)
- Maximum line length: 80-100 characters (language-dependent)
- Use trailing commas in multi-line structures

### Type Safety

- **TypeScript**: Enable strict mode, avoid `any` type, use explicit return types
- **Python**: Use type hints, `from typing import` for complex types
- **Rust**: Leverage Rust's type system, avoid `unwrap()` without error handling
- **Go**: Use explicit types where clarity is needed

### Naming Conventions

- **Variables/functions**: camelCase (JavaScript/TypeScript/Go), snake_case (Python)
- **Constants**: UPPER_SNAKE_CASE
- **Classes/Types**: PascalCase
- **Files**: kebab-case for web assets, snake_case for source files
- Be descriptive and concise, avoid abbreviations unless widely understood

### Error Handling

- Use proper error handling patterns for each language:
  - JavaScript/TypeScript: try/catch blocks, Result/Either patterns
  - Python: try/except blocks, specific exception types
  - Rust: Result<T, E> and Option<T> types, `?` operator
  - Go: Multiple return values, explicit error checks
- Provide meaningful error messages with context
- Log errors appropriately without exposing sensitive information

### Code Organization

- Keep functions small and focused (single responsibility)
- Use meaningful function and variable names
- Add comments only when necessary to explain complex logic
- Group related functionality together
- Use consistent file structure across the project

### Git Conventions

- Write clear, concise commit messages in imperative mood
- Use conventional commit format: `type(scope): description`
- Types: feat, fix, docs, style, refactor, test, chore
- Keep commits focused on a single change
- Include appropriate tests for new functionality

### Security Best Practices

- Never commit secrets, API keys, or sensitive data
- Validate all user inputs
- Use parameterized queries for database operations
- Implement proper authentication and authorization
- Keep dependencies updated and scan for vulnerabilities
- Use HTTPS for all external communications

### Performance Considerations

- Optimize algorithms for time and space complexity
- Use appropriate data structures
- Implement caching where beneficial
- Minimize database queries and API calls
- Profile code to identify bottlenecks
- Consider lazy loading for expensive operations

### Testing Guidelines

- Write unit tests for core functionality
- Aim for high test coverage but focus on critical paths
- Use descriptive test names that explain what is being tested
- Mock external dependencies in unit tests
- Include integration tests for complex workflows
- Test edge cases and error conditions

## Project-Specific Notes

This repository appears to be a new project. When initializing:

1. Choose appropriate technology stack based on requirements
2. Set up proper project structure with separation of concerns
3. Configure linting and formatting tools from the start
4. Establish testing framework and CI/CD pipeline
5. Create comprehensive README with setup instructions

## Tool Configuration

Preferred tools (when available):

- **Package managers**: npm, pip, cargo, go mod
- **Linting**: ESLint, ruff, clippy, golangci-lint
- **Formatting**: Prettier, Black, rustfmt, gofmt
- **Testing**: Jest, pytest, cargo test, go test
- **Documentation**: JSDoc, docstrings, rustdoc, godoc

Always run linting and type checking before committing changes.
