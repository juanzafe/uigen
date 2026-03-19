# UIGen - Agent Guidelines

This document provides guidelines for agentic coding agents working on the UIGen codebase.

## Project Overview

UIGen is an AI-powered React component generator with live preview functionality. It uses Next.js 15 with App Router, React 19, TypeScript, and Tailwind CSS v4. The application features a virtual file system, AI-powered code generation via Anthropic Claude, and real-time preview capabilities.

## Development Commands

### Core Commands
- `npm run dev` - Start development server with Turbopack
- `npm run dev:daemon` - Start dev server in background with logging
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run all tests with Vitest

### Testing Commands
- `npm run test` - Run all tests
- `npm run test [file]` - Run specific test file
- `npm run test -- --run` - Run tests in watch mode
- `npm run test -- --reporter=verbose` - Verbose test output

### Database Commands
- `npm run setup` - Install dependencies and initialize database
- `npm run db:reset` - Reset database with force flag

### Project Setup
```bash
npm run setup
```

## Code Style Guidelines

### Import Organization
- Use absolute imports with `@/` alias for src directory
- Group imports: external libraries, internal modules, relative imports
- Example: `import { useState } from "react";`

### TypeScript Configuration
- Strict mode enabled
- Target: ES2017
- Module: ESNext
- Use `server-only` for server-side code
- Interface names: PascalCase with descriptive names

### Component Structure
- Functional components with React 19 features
- Export as named exports
- Use `cn()` utility for conditional classes
- Follow shadcn/ui component patterns

### File Naming
- Components: PascalCase (e.g., `Button.tsx`, `CodeEditor.tsx`)
- Utilities: camelCase (e.g., `file-system.ts`, `auth.ts`)
- Tests: `[filename].test.tsx` or `[filename].test.ts`
- Contexts: camelCase with `-context` suffix

### Styling Guidelines
- Tailwind CSS v4 with CSS variables
- Follow shadcn/ui design system
- Use `cn()` utility for conditional classes
- Custom variants for dark mode
- CSS custom properties for theming

### Error Handling
- Try-catch blocks for async operations
- Log errors appropriately
- Return meaningful error messages
- Use server-only for sensitive operations

### State Management
- React hooks for local state
- Contexts for global state
- VirtualFileSystem for file operations
- Prisma for database operations

### Architecture Patterns
- Virtual file system for in-memory operations
- Use `VirtualFileSystem` class for file operations
- Implement proper serialization/deserialization
- Use Anthropic SDK for AI operations
- Implement proper streaming responses
- Handle errors gracefully
- Use tools for file operations
- JWT-based authentication
- Use `server-only` for auth logic
- Implement proper session management
- Secure cookie handling
- Prisma ORM with SQLite
- Use migrations for schema changes
- Implement proper error handling
- Use transactions for complex operations
- **Database schema is defined in `prisma/schema.prisma`**

## Testing Guidelines

### Test Structure
- Use Vitest for unit testing
- Use Testing Library for component testing
- Mock external dependencies
- Test both happy path and error scenarios

### Test Files
- Place tests alongside source files in `__tests__` directories
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

### Mocking
- Mock external APIs and services
- Use vi.mock() for module mocking
- Create test doubles for complex dependencies

## Code Quality

### Linting
- ESLint with Next.js configuration
- Run `npm run lint` before committing
- Fix linting errors automatically when possible

### Type Safety
- Enable strict TypeScript mode
- Use proper typing for all functions
- Avoid `any` type when possible
- Use interfaces for complex objects

### Performance
- Use React.memo for expensive components
- Implement proper loading states
- Optimize bundle size
- Use code splitting when appropriate

## Common Patterns

### API Routes
- Use `server-only` for server logic
- Implement proper error handling
- Use JSON responses
- Validate input data

### Components
- Use React 19 features
- Implement proper accessibility
- Use semantic HTML
- Follow responsive design principles

### Hooks
- Use custom hooks for complex logic
- Follow naming convention `use[Feature]`
- Implement proper cleanup
- Use useCallback for performance

## Environment Configuration

### Required Variables
- `ANTHROPIC_API_KEY` - Optional for AI functionality
- `JWT_SECRET` - Required for authentication
- `NODE_ENV` - Environment type

### Development
- Use development server with hot reload
- Enable logging for debugging
- Use mock providers when needed

## Deployment

### Build Process
- Run `npm run build` for production
- Ensure all tests pass
- Run linting checks
- Optimize bundle size

### Environment Setup
- Configure environment variables
- Set up database
- Configure domain and SSL
- Set up monitoring and logging

## Security Considerations

### Authentication
- Use secure JWT tokens
- Implement proper session management
- Validate user input
- Protect against common vulnerabilities

### Data Protection
- Use server-only for sensitive operations
- Validate all user input
- Implement proper error handling
- Use parameterized queries

### API Security
- Validate all API requests
- Implement rate limiting
- Use proper authentication
- Protect against injection attacks

## Debugging

### Common Issues
- Check console logs for errors
- Verify environment variables
- Check database connections
- Validate API responses

### Tools
- Use browser dev tools
- Use VS Code debugger
- Check network requests
- Review server logs

## Best Practices

### Code Organization
- Keep components small and focused
- Use descriptive names
- Follow established patterns
- Document complex logic

### Performance
- Optimize images and assets
- Use lazy loading
- Implement caching
- Monitor bundle size

### Maintainability
- Write clean, readable code
- Add meaningful comments
- Follow established conventions
- Keep dependencies updated