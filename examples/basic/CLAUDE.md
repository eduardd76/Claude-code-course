# Example CLAUDE.md — Basic Project

> This is an example CLAUDE.md file for a simple Node.js web application.
> Copy and adapt this for your own projects.

## Project Overview

This is a simple Express.js REST API for managing a todo list.

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Express.js 4.x
- **Language**: TypeScript 5.x
- **Database**: SQLite via better-sqlite3
- **Testing**: Vitest
- **Linting**: ESLint + Prettier

## Project Structure

```
src/
├── index.ts          # Entry point, Express app setup
├── routes/
│   ├── todos.ts      # Todo CRUD routes
│   └── health.ts     # Health check endpoint
├── models/
│   └── todo.ts       # Todo model and types
├── middleware/
│   ├── errorHandler.ts
│   └── validation.ts
└── utils/
    └── database.ts   # Database connection and setup
tests/
├── routes/
│   └── todos.test.ts
└── setup.ts
```

## Commands

- **Dev server**: `npm run dev`
- **Build**: `npm run build`
- **Start**: `npm start`
- **Test**: `npm test`
- **Lint**: `npm run lint`
- **Format**: `npm run format`

## Code Style

- Use TypeScript strict mode
- Prefer `const` over `let`, never use `var`
- Use async/await, not callbacks or raw promises
- Use named exports, not default exports
- Error messages should be user-friendly
- All API responses follow the format: `{ data: T, error?: string }`

## API Conventions

- RESTful routes: GET /todos, POST /todos, PUT /todos/:id, DELETE /todos/:id
- Always validate request bodies before processing
- Return appropriate HTTP status codes (200, 201, 400, 404, 500)
- Include error details in response body

## Testing

- Write tests for all new endpoints
- Use descriptive test names: `it('should return 404 when todo not found')`
- Test both success and error cases
- Run tests before committing: `npm test`
