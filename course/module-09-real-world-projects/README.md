# Module 9: Real-World Projects & Case Studies

> **Course:** Claude Code from Zero to Mastery | **Module 9 of 10**
> **Prerequisites:** Modules 1-8 completed, Claude Code installed and configured, familiarity with hooks, sub-agents, and MCP
> **Estimated Time:** 3-4 hours (choose one or more projects to build)

---

## Learning Objectives

By the end of this module, you will be able to:

- **Apply** all Claude Code skills from previous modules to real-world, production-grade projects
- **Build** complete applications end-to-end using Claude Code as your development partner
- **Learn** from practical case studies that demonstrate how teams use Claude Code at scale
- **Recognize** production workflow patterns that maximize Claude Code's effectiveness in professional settings
- **Adapt** your Claude Code usage to different project types — full-stack apps, CLI tools, APIs, legacy modernization, and AI-powered applications

---

## Table of Contents

1. [Project 1: Build a Full-Stack Todo App](#1-project-1-build-a-full-stack-todo-app)
2. [Project 2: Build a CLI Tool](#2-project-2-build-a-cli-tool)
3. [Project 3: Build a REST API with Authentication](#3-project-3-build-a-rest-api-with-authentication)
4. [Project 4: Refactor a Legacy Codebase](#4-project-4-refactor-a-legacy-codebase)
5. [Project 5: Build an AI-Powered Application](#5-project-5-build-an-ai-powered-application)
6. [Case Study: Automating Code Reviews at Scale](#6-case-study-automating-code-reviews-at-scale)
7. [Case Study: Migration from Monolith to Microservices](#7-case-study-migration-from-monolith-to-microservices)
8. [Case Study: Building an AI Life Co-Pilot](#8-case-study-building-an-ai-life-co-pilot)
9. [Production Workflow Patterns](#9-production-workflow-patterns)
10. [Choose Your Project: Hands-On Exercise](#10-choose-your-project-hands-on-exercise)
11. [Key Takeaways](#11-key-takeaways)
12. [Next Module](#12-next-module)

---

## Introduction

You have spent eight modules learning the fundamentals, commands, prompting techniques, sub-agents, MCP servers, skills, hooks, and automation workflows. Now it is time to put everything together.

This module is structured differently from the previous ones. Instead of introducing new Claude Code features, it focuses entirely on **applying what you already know** to realistic, end-to-end projects. Each project is designed to exercise a different combination of skills and to mirror the kinds of work professional developers do every day.

You do not need to complete every project. Read through all of them to understand the patterns, then **choose at least one** to build from start to finish. The case studies are meant to be read and studied — they represent real-world experiences from teams and individuals using Claude Code in production.

---

## 1. Project 1: Build a Full-Stack Todo App

This project walks you through building a complete full-stack web application using Claude Code. It is intentionally structured as a multi-step, multi-prompt workflow to demonstrate how you break a real project into manageable pieces and guide Claude Code through each phase.

### Why This Project

A todo app may seem simple on the surface, but building one properly exercises a wide range of skills: database design, API development, frontend components, state management, validation, error handling, and testing. It is the perfect "hello world" for full-stack Claude Code development.

### Prerequisites

- Node.js 18+ installed
- Basic familiarity with Next.js (or willingness to learn alongside Claude)
- A terminal with Claude Code ready

### Step 1: Initialize the Project

Start by telling Claude Code to scaffold the entire project. Be specific about the technology choices so Claude makes the right decisions from the beginning.

```bash
claude "Create a new Next.js 14 project with TypeScript, Tailwind CSS, and Prisma.
Set up the project structure with:
- /app directory for Next.js app router
- /prisma for database schema
- /components for React components
- /lib for utility functions
Initialize a SQLite database for development."
```

**What Claude Code will do:**

1. Run `npx create-next-app@latest` with the appropriate flags
2. Install additional dependencies (`prisma`, `@prisma/client`, etc.)
3. Set up the directory structure
4. Initialize Prisma with SQLite as the datasource
5. Create initial configuration files

**What to watch for:** Claude Code should create a clean project structure. If it installs unnecessary dependencies or creates files outside your expected structure, provide corrective feedback immediately. Check the `package.json` and `prisma/schema.prisma` before moving on.

### Step 2: Create the Database Schema

```bash
claude "Create a Prisma schema for a todo app with:
- Todo model: id, title, description, completed, priority (low/medium/high), createdAt, updatedAt
- Category model: id, name, color
- Many-to-many relation between Todo and Category
Run prisma migrate to create the database."
```

**What Claude Code will do:**

1. Edit `prisma/schema.prisma` to define the models
2. Create the implicit many-to-many relation (Prisma handles the join table automatically)
3. Run `npx prisma migrate dev --name init` to create the SQLite database
4. Generate the Prisma client

**Expected schema structure:**

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Todo {
  id          String     @id @default(cuid())
  title       String
  description String?
  completed   Boolean    @default(false)
  priority    String     @default("medium") // low, medium, high
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  categories  Category[]
}

model Category {
  id    String @id @default(cuid())
  name  String @unique
  color String @default("#6B7280")
  todos Todo[]
}
```

**Review checkpoint:** Before proceeding, verify the migration ran successfully and the database file exists. Ask Claude to confirm:

```bash
claude "Verify the Prisma migration succeeded. Show me the current schema
and confirm the database file exists."
```

### Step 3: Build API Routes

```bash
claude "Create Next.js API routes for CRUD operations on todos:
- GET /api/todos - list all todos with filtering and sorting
- POST /api/todos - create a new todo
- PUT /api/todos/[id] - update a todo
- DELETE /api/todos/[id] - delete a todo
Include proper error handling and validation using zod."
```

**What Claude Code will do:**

1. Install `zod` for input validation
2. Create a shared Prisma client instance in `lib/prisma.ts`
3. Create route handlers in the App Router format (`app/api/todos/route.ts` and `app/api/todos/[id]/route.ts`)
4. Implement filtering (by category, priority, completion status) via query parameters
5. Implement sorting (by date, priority) via query parameters
6. Add zod schemas for request body validation
7. Add try-catch error handling with appropriate HTTP status codes

**Expected API behavior:**

```bash
# List todos with filters
GET /api/todos?completed=false&priority=high&sort=createdAt&order=desc

# Create a todo
POST /api/todos
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "medium",
  "categoryIds": ["cat_1", "cat_2"]
}

# Update a todo
PUT /api/todos/todo_123
{
  "completed": true
}

# Delete a todo
DELETE /api/todos/todo_123
```

**Validation tip:** Ask Claude to also create the category API routes while it is in the flow:

```bash
claude "Also create CRUD API routes for categories at /api/categories.
Follow the same patterns you just established for todos."
```

### Step 4: Build the UI

This is the largest step. Be detailed in your prompt so Claude builds exactly what you want:

```bash
claude "Create the todo app UI with:
- A main page showing all todos grouped by category
- Add todo form with title, description, priority, and category
- Toggle completion, edit, and delete functionality
- Filter by category, priority, and completion status
- Responsive design with Tailwind CSS
Use server components where possible and client components for interactivity."
```

**What Claude Code will do:**

1. Create server components for the main page layout and data fetching
2. Create client components for interactive elements (forms, toggles, filters)
3. Build a `TodoList` component that groups todos by category
4. Build a `TodoItem` component with completion toggle, edit, and delete actions
5. Build an `AddTodoForm` component with validation
6. Build a `FilterBar` component for category, priority, and status filtering
7. Style everything with Tailwind CSS utility classes
8. Set up proper data fetching with Server Actions or API calls

**Iterative refinement:** The first pass may not be exactly what you want. This is where the iterative nature of Claude Code shines:

```bash
# Refine the design
claude "The todo list looks too cramped. Add more spacing between items,
use card-style containers for each todo, and add subtle hover effects.
Also add a priority indicator — a small colored dot (red for high,
yellow for medium, green for low)."

# Add missing features
claude "Add drag-and-drop reordering of todos within each category group.
Use the @hello-pangea/dnd library."

# Fix issues
claude "The category filter is not working — clicking a category does not
filter the list. Debug and fix."
```

### Step 5: Add Tests

```bash
claude "Write comprehensive tests:
- Unit tests for API routes using vitest
- Component tests using React Testing Library
- Integration tests for the full CRUD flow
Aim for >80% code coverage."
```

**What Claude Code will do:**

1. Install testing dependencies (`vitest`, `@testing-library/react`, `@testing-library/jest-dom`, etc.)
2. Configure Vitest with the proper Next.js setup
3. Write unit tests for each API route handler, mocking Prisma
4. Write component tests for `TodoItem`, `TodoList`, `AddTodoForm`, and `FilterBar`
5. Write integration tests that exercise the full create-read-update-delete flow
6. Run the test suite and fix any failures

**Post-test refinement:**

```bash
# Check coverage
claude "Run the tests with coverage reporting. If any files are below 80%
coverage, write additional tests to bring them up."

# Fix flaky tests
claude "The TodoList component test is failing intermittently.
Diagnose the timing issue and fix it."
```

### Full Project Summary

By the end of this project, you will have:

- A working Next.js 14 application with TypeScript
- A SQLite database with Prisma ORM
- RESTful API routes with validation and error handling
- A responsive React UI with filtering, sorting, and CRUD operations
- A comprehensive test suite with >80% coverage

**Key Claude Code skills exercised:** Project scaffolding, multi-file generation, iterative refinement, test writing, debugging, and running shell commands to verify work.

---

## 2. Project 2: Build a CLI Tool

Command-line tools are one of the most satisfying things to build — they are self-contained, immediately useful, and exercise different design muscles than web applications. This project uses Claude Code to build a fully featured CLI todo manager.

### Why This Project

CLI tools demand clean argument parsing, file I/O, user-friendly output formatting, and robust error handling. Building one with Claude Code demonstrates how to work on a non-web project and produce something you can install globally and use every day.

### The Full Prompt

```bash
claude "Build a CLI todo manager using Commander.js and TypeScript:

Features:
- todo add 'task name' --priority high --due 2026-03-01
- todo list [--filter completed|pending] [--sort priority|date]
- todo done <id>
- todo remove <id>
- todo stats (show completion stats)

Store todos in a JSON file at ~/.todos.json
Add colorful terminal output using chalk
Include a help command with examples

Technical requirements:
- TypeScript with strict mode
- Compile to a single executable with tsup or esbuild
- Add a bin entry in package.json so it can be installed globally
- Proper error handling for missing files, invalid IDs, etc.
- Unit tests for core logic (add, remove, complete, filter, sort)"
```

### Step-by-Step Breakdown

If you prefer a more incremental approach (recommended for learning), break it into phases:

**Phase 1: Project Setup**

```bash
claude "Initialize a new TypeScript project for a CLI tool called 'todo-cli'.
Set up:
- package.json with bin entry pointing to dist/index.js
- tsconfig.json with strict mode
- tsup.config.ts for bundling
- Commander.js for argument parsing
- chalk for colored output
Create the entry point at src/index.ts with a basic Commander setup."
```

**Phase 2: Data Layer**

```bash
claude "Create a TodoStore class in src/store.ts that:
- Reads and writes todos to ~/.todos.json
- Handles the case where the file does not exist yet (create it)
- Has methods: add, remove, complete, list, getById
- Each todo has: id (auto-generated short ID), title, priority,
  dueDate, completed, createdAt
- Uses proper TypeScript interfaces for the Todo type
- Includes error handling for file read/write failures"
```

**Phase 3: Commands**

```bash
claude "Implement all CLI commands in src/commands/:
- add.ts: Add a todo with optional --priority and --due flags
- list.ts: List todos with optional --filter and --sort flags
- done.ts: Mark a todo as completed by ID
- remove.ts: Remove a todo by ID
- stats.ts: Show completion statistics (total, completed, pending,
  by priority breakdown)

Each command should:
- Use chalk for colored output (green for completed, red for high priority, etc.)
- Print a formatted table for list output
- Confirm destructive actions (remove)
- Show helpful error messages for invalid input"
```

**Phase 4: Polish and Test**

```bash
claude "Add finishing touches:
1. A help command that shows usage examples for each command
2. Tab completion support using tabtab or omelette
3. A --json flag on the list command for machine-readable output
4. Unit tests for the TodoStore class
5. Integration tests that run CLI commands and verify output
6. A README with installation and usage instructions

Run all tests and make sure they pass."
```

### Expected Output

When complete, the CLI should work like this:

```bash
$ todo add "Write module 9 content" --priority high --due 2026-03-15
  Added: Write module 9 content (ID: a3f2)
  Priority: HIGH | Due: 2026-03-15

$ todo add "Review pull requests" --priority medium
  Added: Review pull requests (ID: b7c1)
  Priority: MEDIUM | Due: none

$ todo add "Update dependencies" --priority low
  Added: Update dependencies (ID: d4e8)
  Priority: LOW | Due: none

$ todo list
  ID    Priority  Status   Due          Title
  a3f2  HIGH      pending  2026-03-15   Write module 9 content
  b7c1  MEDIUM    pending  -            Review pull requests
  d4e8  LOW       pending  -            Update dependencies

$ todo done a3f2
  Completed: Write module 9 content

$ todo list --filter completed
  ID    Priority  Status     Due          Title
  a3f2  HIGH      completed  2026-03-15   Write module 9 content

$ todo stats
  Total: 3 | Completed: 1 (33%) | Pending: 2 (67%)
  By Priority: HIGH: 1 | MEDIUM: 1 | LOW: 1

$ todo remove d4e8
  Are you sure you want to remove "Update dependencies"? (y/N) y
  Removed: Update dependencies
```

**Key Claude Code skills exercised:** TypeScript project setup, file I/O, argument parsing, formatting terminal output, bundling, global installation, and testing non-web applications.

---

## 3. Project 3: Build a REST API with Authentication

This project builds a production-ready REST API with authentication, role-based access control, and all the middleware and patterns you would expect in a real backend service. It is the most architecturally complex project in this module.

### Why This Project

Authentication, authorization, and API design are foundational skills for backend development. This project demonstrates how Claude Code handles complex, multi-layered architectures with clean separation of concerns.

### The Full Prompt

For experienced developers who want Claude to build the entire API in one pass:

```bash
claude "Create an Express.js REST API with:

1. Project setup: TypeScript, Express, Prisma, PostgreSQL
2. Authentication: JWT with refresh tokens, bcrypt password hashing
3. User management: registration, login, profile, password reset
4. RBAC: admin, user, moderator roles
5. API endpoints:
   - POST /auth/register
   - POST /auth/login
   - POST /auth/refresh
   - GET /users/me
   - PUT /users/me
6. Middleware: auth, rate limiting, CORS, helmet
7. Validation: zod schemas for all inputs
8. Error handling: centralized error handler with proper HTTP codes
9. Logging: winston with request logging
10. Tests: Jest + Supertest for all endpoints

Follow clean architecture with controllers, services, and repositories."
```

### Incremental Approach

For a more guided build, break it into layers:

**Layer 1: Project Foundation**

```bash
claude "Set up a new Express.js + TypeScript project with:
- src/ directory with separate folders for controllers, services,
  repositories, middleware, routes, utils, and config
- Prisma with PostgreSQL (use DATABASE_URL from .env)
- Environment variable management with dotenv
- A basic health check endpoint at GET /health
- ESLint and Prettier configured
- tsconfig.json with path aliases (@/ maps to src/)

Create a docker-compose.yml with a PostgreSQL container for local development.
Do NOT create the actual business logic yet — just the skeleton."
```

**Layer 2: Database Schema and Repository Layer**

```bash
claude "Create the Prisma schema for:
- User model: id, email (unique), passwordHash, name, role (enum: ADMIN,
  MODERATOR, USER), emailVerified, createdAt, updatedAt
- RefreshToken model: id, token (unique), userId (relation), expiresAt,
  createdAt
- PasswordResetToken model: id, token (unique), userId, expiresAt, used

Run the migration.

Then create repository classes in src/repositories/:
- UserRepository: findByEmail, findById, create, update, delete
- TokenRepository: createRefreshToken, findRefreshToken, deleteRefreshToken,
  deleteAllUserTokens, createPasswordResetToken, findPasswordResetToken

Repositories should use Prisma client and handle database errors gracefully."
```

**Layer 3: Authentication Service**

```bash
claude "Create the authentication service in src/services/auth.service.ts:

- register(email, password, name): Hash password with bcrypt (12 rounds),
  create user, generate JWT access token (15 min expiry) and refresh token
  (7 day expiry), return both tokens

- login(email, password): Verify credentials, generate new token pair,
  return tokens

- refresh(refreshToken): Validate refresh token, check expiration,
  rotate the refresh token (delete old, create new), return new token pair

- logout(refreshToken): Delete the refresh token from the database

- resetPassword(token, newPassword): Validate reset token, update password,
  invalidate all refresh tokens for that user

JWT should include: userId, email, role in the payload.
Use separate secrets for access and refresh tokens (from env vars).

Also create src/utils/jwt.ts with sign and verify helper functions."
```

**Layer 4: Middleware**

```bash
claude "Create middleware in src/middleware/:

1. auth.middleware.ts:
   - Extract Bearer token from Authorization header
   - Verify JWT and attach user to request
   - Return 401 for missing/invalid/expired tokens
   - Add TypeScript types for the extended Request object

2. rbac.middleware.ts:
   - Accept an array of allowed roles
   - Check the authenticated user's role against allowed roles
   - Return 403 for insufficient permissions
   - Usage: rbac(['ADMIN', 'MODERATOR'])

3. rate-limit.middleware.ts:
   - Use express-rate-limit
   - Different limits for different routes:
     - Auth routes: 5 requests per minute
     - General API: 100 requests per minute

4. validate.middleware.ts:
   - Accept a zod schema
   - Validate request body against the schema
   - Return 400 with detailed error messages on validation failure
   - Usage: validate(registerSchema)

5. error.middleware.ts:
   - Centralized error handler (Express error middleware)
   - Custom AppError class with statusCode and isOperational flag
   - Log errors with winston
   - Return sanitized error responses (no stack traces in production)"
```

**Layer 5: Routes and Controllers**

```bash
claude "Create routes and controllers:

src/routes/auth.routes.ts:
- POST /auth/register → AuthController.register
- POST /auth/login → AuthController.login
- POST /auth/refresh → AuthController.refresh
- POST /auth/logout → AuthController.logout (requires auth)
- POST /auth/forgot-password → AuthController.forgotPassword
- POST /auth/reset-password → AuthController.resetPassword

src/routes/user.routes.ts:
- GET /users/me → UserController.getProfile (requires auth)
- PUT /users/me → UserController.updateProfile (requires auth)
- GET /users → UserController.listUsers (requires auth + ADMIN role)
- DELETE /users/:id → UserController.deleteUser (requires auth + ADMIN role)

src/controllers/auth.controller.ts and user.controller.ts:
- Each method should validate input, call the service layer, and return
  a consistent response envelope: { success: boolean, data?: any, error?: string }
- Use the validate middleware for input validation
- Use proper HTTP status codes (201 for creation, 200 for success, etc.)

Wire everything up in src/app.ts with:
- CORS (configurable origins from env)
- Helmet for security headers
- JSON body parser with 10kb limit
- Request logging with winston
- The route files mounted at their prefixes
- The centralized error handler as the last middleware"
```

**Layer 6: Testing**

```bash
claude "Write comprehensive tests using Jest and Supertest:

src/__tests__/auth.test.ts:
- Test registration with valid and invalid data
- Test login with correct and incorrect credentials
- Test token refresh with valid and expired tokens
- Test logout
- Test rate limiting on auth routes

src/__tests__/user.test.ts:
- Test get profile with valid token
- Test update profile
- Test list users as admin (should succeed)
- Test list users as regular user (should fail with 403)
- Test delete user as admin

Test setup:
- Use a separate test database (SQLite for speed)
- Create helper functions for generating auth tokens
- Clean the database between tests
- Mock external services (email for password reset)

Run the tests and ensure all pass. Show me the coverage report."
```

### Architecture Diagram

When the project is complete, the architecture should look like this:

```
Request Flow:

  Client Request
       |
       v
  ┌─────────────────┐
  │   Express App   │
  │  (CORS, Helmet, │
  │   Body Parser)  │
  └───────┬─────────┘
          |
          v
  ┌─────────────────┐
  │  Rate Limiter   │
  └───────┬─────────┘
          |
          v
  ┌─────────────────┐
  │    Router       │──── /auth/* ──── Auth Controller
  │                 │──── /users/* ─── User Controller
  └───────┬─────────┘
          |
          v
  ┌─────────────────┐     ┌──────────────────┐
  │   Auth / RBAC   │────>│   Validation     │
  │   Middleware    │     │   Middleware      │
  └───────┬─────────┘     └───────┬──────────┘
          |                        |
          v                        v
  ┌─────────────────────────────────────────┐
  │            Service Layer                 │
  │   (AuthService, UserService)            │
  └───────────────────┬─────────────────────┘
                      |
                      v
  ┌─────────────────────────────────────────┐
  │          Repository Layer                │
  │   (UserRepo, TokenRepo)                 │
  └───────────────────┬─────────────────────┘
                      |
                      v
  ┌─────────────────────────────────────────┐
  │        Prisma Client / PostgreSQL        │
  └─────────────────────────────────────────┘
```

**Key Claude Code skills exercised:** Multi-layer architecture, security implementation, middleware chains, environment configuration, Docker setup, and comprehensive API testing.

---

## 4. Project 4: Refactor a Legacy Codebase

This project addresses one of the most common real-world scenarios developers face: taking an existing codebase that has accumulated technical debt and modernizing it systematically. Claude Code is exceptionally well-suited for this kind of work because it can read the entire codebase, understand the existing patterns, and apply consistent transformations.

### Why This Project

Greenfield projects are fun, but most professional development work involves existing code. Learning to use Claude Code for refactoring, migration, and modernization will save you more time in your career than any other skill in this course.

### Step 1: Analyze the Codebase

Before changing anything, you need to understand what you are working with. Claude Code's ability to read and search an entire project makes this initial analysis fast and thorough.

```bash
claude "Analyze this codebase and create a detailed report covering:
- Technology stack and dependencies (including outdated ones)
- Architecture patterns used (MVC, layered, monolithic, etc.)
- Code quality issues (duplication, long functions, deep nesting)
- Security vulnerabilities (hardcoded secrets, SQL injection, XSS, etc.)
- Test coverage gaps (which modules have tests, which do not)
- Modernization opportunities (old syntax, deprecated APIs, etc.)
- Dependency audit (any packages with known vulnerabilities)

Format the report as a markdown document with sections and priorities."
```

**What Claude Code will do:**

1. Read `package.json` (or equivalent) to identify dependencies and their versions
2. Scan the directory structure to understand the architecture
3. Read key files to identify coding patterns
4. Search for known anti-patterns (callbacks, `var`, `require()` in a module project, etc.)
5. Look for security issues (hardcoded strings that look like secrets, unsanitized inputs, etc.)
6. Check for test files and estimate coverage
7. Produce a structured report

**Example output excerpt:**

```markdown
## Codebase Analysis Report

### Technology Stack
- Node.js 14 (EOL — should upgrade to 20 LTS)
- Express 4.17 (current, but middleware patterns are outdated)
- MongoDB with raw driver (no ODM, manual query building)
- No TypeScript — all JavaScript with inconsistent JSDoc annotations
- Mocha + Chai for testing (only 12 test files for 47 source files)

### Critical Issues
1. **Hardcoded database credentials** in config/db.js (line 3)
2. **No input validation** on any API endpoint
3. **SQL injection risk** in search endpoint (string concatenation in queries)
4. **No rate limiting** on authentication endpoints

### Modernization Opportunities (Priority Order)
1. Migrate to TypeScript (high impact, medium effort)
2. Replace callbacks with async/await (high impact, low-medium effort)
3. Add input validation with zod (high impact, low effort)
4. Replace raw MongoDB driver with Mongoose (medium impact, medium effort)
5. Add comprehensive test coverage (high impact, high effort)
```

### Step 2: Create a Migration Plan

Based on the analysis, ask Claude Code to create a prioritized migration plan:

```bash
claude "Based on your analysis, create a detailed migration plan to modernize
this codebase. Structure it as phases:

Phase 1: Critical fixes (security issues, no breaking changes)
Phase 2: TypeScript migration (file by file, starting with utilities)
Phase 3: Async/await migration (replace callbacks)
Phase 4: Architecture improvements (dependency injection, proper error handling)
Phase 5: Test coverage (target 80%)

For each phase:
- List every file that needs to change
- Estimate the risk level (low/medium/high)
- Note any dependencies between changes
- Specify how to verify the change did not break anything

Prioritize by: security risk > stability > developer experience."
```

**What Claude Code will do:**

1. Cross-reference the analysis with the actual file list
2. Determine dependency order (which files import which)
3. Identify the safest starting point (leaf-node utilities that nothing else depends on)
4. Create a phased plan with verification steps

### Step 3: Execute Phase 1 — Critical Security Fixes

```bash
claude "Execute Phase 1 of the migration plan: critical security fixes.

1. Move all hardcoded credentials to environment variables. Create a .env.example
   file showing required variables (without actual values). Update .gitignore to
   exclude .env.

2. Add input validation to all API endpoints. Use a lightweight approach — we will
   add zod later, but for now add basic type checking and sanitization.

3. Fix the SQL injection vulnerability in the search endpoint by using
   parameterized queries.

4. Add rate limiting to the auth endpoints (5 requests per minute per IP).

After each fix, run the existing test suite to make sure nothing broke."
```

**The key pattern here:** Notice how we ask Claude to run tests after each change. This is the incremental refactoring pattern — make a small change, verify it works, repeat. Claude Code's ability to run your test suite in the same session as it edits code makes this loop tight and efficient.

### Step 4: Execute Phase 2 — TypeScript Migration

```bash
claude "Start the TypeScript migration. Begin with the utility functions in
src/utils/ — these are the lowest-risk files because they have no side effects
and other files depend on them (but they depend on nothing).

For each file:
1. Rename from .js to .ts
2. Add proper TypeScript types for all function parameters and return values
3. Add interfaces for any object shapes
4. Fix any type errors revealed by strict mode
5. Run the test suite to verify nothing broke

Start with src/utils/format.js and src/utils/validate.js."
```

**Iterating through the migration:**

```bash
# After utilities are done
claude "Continue the TypeScript migration with src/models/. Convert each model
file to TypeScript. Define interfaces for all model shapes. Update imports in
files that reference these models."

# Then services
claude "Continue with src/services/. These are more complex — they use callbacks
currently. For now, just add TypeScript types. We will convert callbacks to
async/await in Phase 3."

# Then routes
claude "Convert src/routes/ to TypeScript. Add proper Request and Response types.
Type the route handlers."
```

### Step 5: Execute Phase 3 — Async/Await Migration

```bash
claude "Convert all callback-based code to async/await. Start with the database
layer in src/repositories/ since services depend on them.

For each file:
1. Replace callback patterns with async/await
2. Replace .then().catch() chains with try/catch
3. Add proper error propagation
4. Update callers to await the results
5. Run tests after each file conversion

Show me a before/after comparison for the first file you convert."
```

**Example before/after that Claude should produce:**

```javascript
// BEFORE: src/repositories/user.repo.js
function findUserByEmail(email, callback) {
  db.collection('users').findOne({ email: email }, function(err, user) {
    if (err) {
      callback(err, null);
      return;
    }
    callback(null, user);
  });
}
```

```typescript
// AFTER: src/repositories/user.repo.ts
async function findUserByEmail(email: string): Promise<User | null> {
  try {
    const user = await db.collection('users').findOne({ email });
    return user;
  } catch (error) {
    throw new DatabaseError(`Failed to find user by email: ${email}`, { cause: error });
  }
}
```

### Best Practices for Legacy Refactoring with Claude Code

1. **Always have tests before refactoring.** If the codebase has no tests, write characterization tests first — tests that capture the current behavior, whether or not that behavior is correct.

2. **Migrate incrementally.** Never try to convert the entire codebase in one prompt. File-by-file or module-by-module keeps the risk manageable.

3. **Verify after every change.** Ask Claude to run the test suite after each modification. Do not batch changes.

4. **Use `/compact` between phases.** After completing Phase 1, compact the conversation before starting Phase 2. The detailed context of Phase 1 is no longer needed.

5. **Commit after each successful phase.** Ask Claude to create a commit at each stable checkpoint:

```bash
claude "All Phase 1 security fixes are passing tests. Commit these changes
with a descriptive message."
```

**Key Claude Code skills exercised:** Codebase analysis, multi-file search, incremental refactoring, running tests in a loop, TypeScript migration, and commit management.

---

## 5. Project 5: Build an AI-Powered Application

This project builds a Retrieval-Augmented Generation (RAG) chatbot — an AI application that can answer questions about your own documents. It combines frontend development, backend API design, AI integration, and vector database usage into a single cohesive project.

### Why This Project

AI-powered applications are the fastest-growing category of software. Building one with Claude Code demonstrates a meta-skill: using an AI tool (Claude Code) to build AI-powered software. The patterns you learn here apply to any AI application.

### The Full Prompt

```bash
claude "Create an AI chatbot application with:

1. Frontend: React with a chat interface
2. Backend: Node.js/Express
3. AI: Claude API integration via Anthropic SDK
4. RAG:
   - Document ingestion endpoint (upload PDFs/text)
   - Text chunking and embedding (using Voyage or similar)
   - Vector storage (using ChromaDB or Pinecone)
   - Retrieval-augmented generation in chat
5. Features:
   - Multi-turn conversation with history
   - Document context included in AI responses
   - Source citations showing which documents informed each answer
   - Conversation history persistence

Include Docker Compose for easy local setup."
```

### Incremental Build

**Phase 1: Backend Foundation**

```bash
claude "Set up the backend for a RAG chatbot:
- Express + TypeScript
- Anthropic SDK for Claude API calls
- A POST /api/chat endpoint that:
  1. Accepts { message: string, conversationId?: string }
  2. Calls the Claude API with the message
  3. Returns the AI response
  4. Stores the conversation in memory (we will add persistence later)
- Include multi-turn support: maintain conversation history per conversationId
- Add proper error handling for API failures and rate limits
- Create a .env file for ANTHROPIC_API_KEY"
```

**Phase 2: Document Ingestion**

```bash
claude "Add document ingestion to the backend:

1. POST /api/documents/upload endpoint:
   - Accept file uploads (PDF and plain text) using multer
   - Extract text from PDFs using pdf-parse
   - Chunk the text into overlapping segments (~500 tokens each, 50 token overlap)
   - Store chunks with metadata (filename, chunk index, original position)

2. Text chunking utility in src/utils/chunker.ts:
   - Split by paragraphs first, then by sentences if paragraphs are too long
   - Maintain overlap between chunks for context continuity
   - Return chunks with metadata

3. For now, store chunks in memory. We will add vector storage next.

Add tests for the chunking logic with various document sizes."
```

**Phase 3: Vector Storage and Retrieval**

```bash
claude "Add vector storage and retrieval:

1. Set up ChromaDB (add to docker-compose.yml)
2. Create an embedding service in src/services/embedding.service.ts:
   - Use the Voyage AI API (or OpenAI embeddings API) to generate embeddings
   - Add retry logic for API failures
   - Batch embedding requests for efficiency

3. Create a vector store service in src/services/vector.service.ts:
   - Store document chunks with their embeddings in ChromaDB
   - Query by similarity: given a user question, find the top 5 most
     relevant chunks
   - Include metadata in results (filename, chunk position)

4. Update the document upload endpoint to:
   - Chunk the document
   - Generate embeddings for each chunk
   - Store in ChromaDB

5. Add a GET /api/documents endpoint that lists all ingested documents."
```

**Phase 4: RAG Integration**

```bash
claude "Integrate RAG into the chat endpoint:

1. When a user sends a message:
   a. Generate an embedding for the user's question
   b. Query ChromaDB for the top 5 most relevant document chunks
   c. Construct a system prompt that includes the retrieved chunks as context
   d. Send the augmented prompt to Claude API
   e. Parse the response and extract source citations

2. The system prompt should instruct Claude to:
   - Answer based on the provided context
   - Cite sources by referencing document names and sections
   - Say 'I don't have enough information' if the context does not cover the question
   - Not make up information that is not in the documents

3. Return the response with:
   - The AI's answer text
   - An array of source citations (document name, relevant excerpt)
   - The conversationId for follow-up messages

4. Add conversation persistence using SQLite (store messages and responses)."
```

**Phase 5: React Frontend**

```bash
claude "Create the React frontend for the chatbot:

1. Chat interface:
   - Message input with send button
   - Chat history displayed as a scrollable list
   - User messages on the right, AI responses on the left
   - Loading indicator while waiting for responses
   - Source citations displayed as expandable cards below AI responses

2. Document management sidebar:
   - List of uploaded documents
   - Upload button with drag-and-drop support
   - Upload progress indicator
   - Delete document button

3. Conversation management:
   - New conversation button
   - List of past conversations in a sidebar
   - Click to load a past conversation

4. Styling:
   - Clean, modern design with Tailwind CSS
   - Dark mode support
   - Responsive layout (sidebar collapses on mobile)
   - Smooth scroll-to-bottom on new messages

Use Vite for the frontend build. Add a proxy configuration for API calls."
```

**Phase 6: Docker Compose**

```bash
claude "Create a docker-compose.yml that runs the entire stack:
- Frontend: Vite dev server (or nginx for production build)
- Backend: Node.js Express server
- ChromaDB: Vector database
- SQLite volume for conversation persistence

Include:
- A Dockerfile for the backend
- A Dockerfile for the frontend
- Environment variable configuration
- Health checks for all services
- A README section explaining how to start everything with docker compose up

Make sure the first-run experience is smooth: clone, add API key to .env,
docker compose up, and visit localhost:3000."
```

### Architecture Overview

```
┌───────────────────────────────────────────────────────────┐
│                     React Frontend                         │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ Chat Window  │  │  Doc Sidebar │  │ Conversation    │  │
│  │             │  │              │  │ History         │  │
│  └──────┬──────┘  └──────┬───────┘  └────────┬────────┘  │
└─────────┼────────────────┼───────────────────┼────────────┘
          │                │                   │
          v                v                   v
┌───────────────────────────────────────────────────────────┐
│                   Express Backend                          │
│  ┌──────────┐  ┌────────────────┐  ┌──────────────────┐  │
│  │ Chat API │  │ Document API   │  │ Conversation API │  │
│  └────┬─────┘  └───────┬────────┘  └────────┬─────────┘  │
│       │                │                     │            │
│       v                v                     v            │
│  ┌──────────────────────────────────────────────────┐    │
│  │              RAG Pipeline                         │    │
│  │  Query → Embed → Retrieve → Augment → Generate   │    │
│  └───────────────────┬──────────────────────────────┘    │
└──────────────────────┼────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          v            v            v
   ┌────────────┐ ┌─────────┐ ┌─────────┐
   │  Claude    │ │ChromaDB │ │ SQLite  │
   │  API       │ │(vectors)│ │(history)│
   └────────────┘ └─────────┘ └─────────┘
```

**Key Claude Code skills exercised:** Full-stack development, third-party API integration, Docker orchestration, AI pipeline design, file upload handling, and building a production-ready multi-service application.

---

## 6. Case Study: Automating Code Reviews at Scale

This case study examines how an engineering team integrated Claude Code into their CI/CD pipeline to automate code reviews on every pull request. The approach combines automated AI review with human review — a hybrid model that catches more issues while reducing human reviewer fatigue.

### The Problem

A mid-sized engineering team (25 developers, 80-120 PRs per week) was experiencing review bottlenecks:

- Average PR review turnaround time: 18 hours
- Recurring issues that reviewers missed: inconsistent error handling, missing input validation, forgotten test updates
- Senior engineers spending 30% of their time on routine code reviews
- New developers making the same mistakes repeatedly

### The Solution: Claude Code in CI/CD

The team set up a GitHub Actions workflow that runs Claude Code on every pull request.

**GitHub Actions Workflow:**

```yaml
# .github/workflows/ai-review.yml
name: AI Code Review

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  ai-review:
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write
      contents: read

    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Full history for diff context

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install Claude Code
        run: npm install -g @anthropic-ai/claude-code

      - name: Run AI Review
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: |
          # Get the diff between the PR branch and the base branch
          DIFF=$(git diff origin/${{ github.base_ref }}...HEAD)

          # Run Claude Code in headless mode with the review prompt
          REVIEW=$(echo "$DIFF" | claude -p "You are a code reviewer for our team.
          Review this diff and check for:
          1. Security issues (injection, XSS, hardcoded secrets, auth bypasses)
          2. Bug risks (null references, off-by-one, race conditions, resource leaks)
          3. Missing error handling (uncaught promises, missing try-catch)
          4. Missing or incorrect input validation
          5. Test coverage gaps (changed code without corresponding test changes)
          6. Style violations (based on our .eslintrc and team conventions)
          7. Performance concerns (N+1 queries, unnecessary re-renders, large payloads)

          Format your review as:
          ## Summary
          One paragraph summarizing the changes.

          ## Issues Found
          For each issue:
          - **File:** path/to/file.ts (line X)
          - **Severity:** Critical / Warning / Suggestion
          - **Description:** What the issue is
          - **Recommendation:** How to fix it

          ## Positive Observations
          Note anything well-done.

          If no issues are found, say so explicitly.
          Do NOT comment on formatting or trivial style issues that a linter would catch.
          Focus on substantive issues that require human judgment." \
          --output-format text --max-turns 3)

          echo "$REVIEW" > review.md

      - name: Post Review Comment
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const review = fs.readFileSync('review.md', 'utf8');

            await github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: `## AI Code Review\n\n${review}\n\n---\n*This review was generated automatically by Claude Code. A human reviewer will follow up.*`
            });
```

### Team-Specific Review Configuration

The team customized the review criteria using a `CLAUDE.md` file at the project root:

```markdown
# CLAUDE.md — Review Context

## Architecture
- This is a microservices project with 5 services
- Each service follows the hexagonal architecture pattern
- All inter-service communication uses gRPC
- Database: PostgreSQL with Prisma ORM

## Review Rules
- All public API endpoints MUST have input validation using zod
- All database queries MUST go through the repository pattern (never raw Prisma in controllers)
- All async functions MUST have error handling (no unhandled promise rejections)
- All new endpoints MUST have corresponding integration tests
- Environment variables MUST be accessed through the config module, never directly via process.env
- All monetary values MUST use integer cents, never floating point dollars
- Rate limiting is REQUIRED on all public-facing endpoints

## Known Exceptions
- The legacy /api/v1/ routes do not follow the new patterns (migration in progress)
- The analytics service uses raw SQL for performance reasons (this is intentional)
```

### Handling False Positives

The team established a process for handling AI review comments that were incorrect or not applicable:

1. **Feedback label:** If an AI comment was wrong, the developer added a `ai-false-positive` label to the PR and replied with a brief explanation.

2. **Weekly calibration:** Every Friday, the team reviewed that week's false positives and updated the `CLAUDE.md` review rules to prevent recurrence.

3. **Severity threshold:** The team configured the workflow to only post comments for issues rated "Critical" or "Warning," filtering out low-confidence "Suggestion" items.

### Results

After three months of using Claude Code for automated reviews:

| Metric | Before | After | Change |
|--------|--------|-------|--------|
| Average PR review turnaround | 18 hours | 4 hours | -78% |
| Bugs caught before merge | 62% | 89% | +44% |
| Senior engineer review time | 30% of week | 12% of week | -60% |
| False positive rate | N/A | 8% (and decreasing) | -- |
| Developer satisfaction with reviews | 3.2/5 | 4.4/5 | +38% |

The key insight was that AI review did not replace human review — it **front-loaded** it. By the time a human reviewer looked at a PR, the routine issues were already flagged, letting them focus on architecture, design, and business logic.

### Lessons Learned

1. **Start with a narrow scope.** The team initially tried to have Claude review everything. This produced too many low-value comments. They refined the prompt to focus on security, bugs, and missing validation — issues with high impact.

2. **The CLAUDE.md file is essential.** Without project-specific context, the AI reviews were generic and often wrong about architectural choices. Adding team conventions and known exceptions dramatically improved quality.

3. **Human review remains necessary.** The AI cannot evaluate whether a feature meets business requirements, whether the UX makes sense, or whether the architectural approach is right. It excels at mechanical verification.

4. **Iterate on the prompt weekly.** The review prompt improved over time as the team identified new patterns to check for and new false positive categories to exclude.

---

## 7. Case Study: Migration from Monolith to Microservices

This case study follows a team that used Claude Code to decompose a monolithic Node.js application into microservices. The migration took four months and Claude Code played a critical role in each phase.

### The Problem

A three-year-old monolithic Express.js application had grown to 180,000 lines of code across 400 files. Deployment took 45 minutes. A bug in the notification system could bring down the entire application. The team of 15 developers frequently had merge conflicts on shared modules.

### Phase 1: Using Claude Code to Identify Service Boundaries

The first step was understanding which parts of the monolith could become independent services.

```bash
claude "Analyze this monolith and identify potential microservice boundaries.

Look at:
1. The directory structure and module organization
2. Import/dependency graphs — which modules depend on which
3. Database table access patterns — which code reads/writes which tables
4. API route groupings — which routes serve which business domains

Suggest 4-6 microservice boundaries. For each:
- Name and responsibility
- Which source files would move to this service
- Which database tables it would own
- Which API routes it would handle
- Dependencies on other proposed services
- Estimated risk/complexity of extraction (low/medium/high)

Format as a detailed migration proposal."
```

**Claude Code's analysis identified six service boundaries:**

1. **Auth Service** — User authentication, sessions, tokens (low risk)
2. **User Service** — Profile management, preferences, account settings (low risk)
3. **Product Service** — Product catalog, inventory, pricing (medium risk)
4. **Order Service** — Cart, checkout, order processing (high risk — most complex domain)
5. **Notification Service** — Email, SMS, push notifications (low risk — already loosely coupled)
6. **Analytics Service** — Tracking, reporting, dashboards (medium risk)

### Phase 2: Generating Microservice Boilerplate

For each identified service, Claude Code generated the initial project scaffold:

```bash
claude "Generate the boilerplate for the Auth Service microservice:

1. New project structure:
   - src/controllers/ — route handlers
   - src/services/ — business logic
   - src/repositories/ — database access
   - src/middleware/ — auth middleware, validation
   - src/proto/ — gRPC service definitions
   - src/config/ — environment configuration

2. Configuration:
   - TypeScript with strict mode
   - Express for HTTP (public-facing API)
   - gRPC for inter-service communication
   - Prisma with its own PostgreSQL database
   - Docker and docker-compose configuration
   - Health check endpoint
   - Graceful shutdown handling

3. Copy the relevant code from the monolith:
   - All auth-related routes, controllers, services, and repositories
   - Auth middleware
   - JWT utility functions
   - Related tests

4. Update imports and adapt to the new project structure.
5. Create the gRPC proto file for auth operations that other services need:
   - ValidateToken(token) -> { valid, userId, role }
   - GetUser(userId) -> { user }

Do NOT modify the monolith yet. Create the new service alongside it."
```

### Phase 3: Creating API Contracts Between Services

Claude Code helped define the gRPC contracts that services would use to communicate:

```bash
claude "Create gRPC proto definitions for inter-service communication:

1. auth.proto:
   - ValidateToken: verify a JWT and return user info
   - GetUserRoles: get permissions for a user

2. user.proto:
   - GetUser: fetch user profile by ID
   - UpdateUser: update user profile
   - BatchGetUsers: fetch multiple users by IDs (for denormalization)

3. product.proto:
   - GetProduct: fetch product by ID
   - CheckInventory: check stock for a product
   - ReserveInventory: temporarily hold stock during checkout

4. notification.proto:
   - SendEmail: send a transactional email
   - SendPush: send a push notification
   - SendBulk: send notifications to multiple users

For each proto file:
- Define the service, request messages, and response messages
- Include proper field types and required/optional annotations
- Add comments explaining each RPC method
- Generate TypeScript types from the proto files using ts-proto"
```

### Phase 4: The Strangler Fig Pattern

The team used the Strangler Fig pattern — gradually routing traffic from the monolith to the new microservices while keeping the monolith running. Claude Code automated the extraction process:

```bash
claude "Implement the strangler fig pattern for the Auth Service:

1. Add an API gateway (Express-based) that sits in front of the monolith:
   - Initially, all routes proxy to the monolith unchanged
   - Configuration allows routing specific paths to specific services

2. Update the gateway to route /auth/* to the new Auth Service:
   - /auth/login -> Auth Service
   - /auth/register -> Auth Service
   - /auth/refresh -> Auth Service
   - All other routes -> Monolith (unchanged)

3. Add a feature flag system:
   - AUTH_SERVICE_ENABLED=true/false
   - When disabled, auth routes still go to the monolith (rollback safety)

4. Update the monolith to call the Auth Service via gRPC for token
   validation instead of using its local auth module:
   - Add a gRPC client for the Auth Service
   - Replace local validateToken() calls with gRPC calls
   - Add fallback: if gRPC call fails, fall back to local validation

5. Create integration tests that verify:
   - Login works through the gateway -> Auth Service
   - Other routes still work through the gateway -> Monolith
   - Token validation works via gRPC
   - Fallback works when Auth Service is down"
```

### Lessons Learned

1. **Claude Code excels at the mechanical extraction work.** Moving code from one project structure to another, updating imports, and creating boilerplate is tedious and error-prone for humans. Claude Code does it quickly and consistently.

2. **Domain understanding still requires humans.** Claude Code could identify service boundaries based on code structure, but the team had to validate those boundaries against business requirements. The initial suggestion to separate "Orders" and "Payments" was rejected because they were too tightly coupled in the business domain.

3. **Incremental migration is essential.** The team migrated one service at a time over four months. Trying to extract all services simultaneously would have been chaotic. Claude Code helped by maintaining the strangler fig gateway configuration as each service was extracted.

4. **Testing at the boundary is critical.** The team wrote comprehensive integration tests for each service boundary before cutting over. Claude Code generated the test scaffolding and helped write tests for the gRPC contracts.

5. **The monolith is your safety net.** The feature flag system that Claude Code helped build was used multiple times to route traffic back to the monolith when a new service had issues.

---

## 8. Case Study: Building an AI Life Co-Pilot

This case study is inspired by community tutorials and developers who have used Claude Code to rapidly prototype personal productivity tools. It demonstrates the "vibe-coding" approach — using Claude Code to build software at the speed of thought, iterating rapidly without getting bogged down in implementation details.

### The Concept

An AI Life Co-Pilot is a personal productivity assistant that integrates with your existing tools — calendar, email, task manager, notes — and uses AI to help you plan your day, summarize information, and stay organized. The developer builds it for themselves, not as a product.

### The Vibe-Coding Approach

Vibe-coding is a term that has emerged in the Claude Code community. It describes a development style where you:

1. Start with a rough idea, not a detailed specification
2. Describe what you want in natural language
3. Let Claude Code build it
4. React to what you see, refine, iterate
5. Treat the first version as a prototype, not a final product

This approach is particularly well-suited for personal tools where you are both the developer and the only user.

### Building the Co-Pilot

**Session 1: The Core Idea**

```bash
claude "I want to build a personal AI life co-pilot. Here is my rough idea:

- A local web app I run on my machine
- It connects to my Google Calendar, Gmail, and Todoist
- Every morning, it gives me a summary: what meetings do I have,
  what emails need responses, what tasks are due
- I can ask it questions in natural language: 'What is my afternoon like?'
  or 'Remind me to follow up with Sarah about the contract'
- It uses Claude to generate the summaries and answer questions

Start with the most basic version: a Node.js backend that connects to
Google Calendar and shows me today's events. We will add more later."
```

**Session 2: Adding Gmail Integration via MCP**

This is where MCP servers (covered in Module 6) become powerful for personal tools:

```bash
claude "Add Gmail integration using the Google MCP server. I want:
- Fetch unread emails from today
- Show subject, sender, and a one-line AI summary of each email
- Flag emails that look like they need a response vs. FYI-only
- Add this to the morning summary alongside calendar events"
```

**Session 3: Adding Task Management**

```bash
claude "Add Todoist integration:
- Fetch tasks due today and overdue tasks
- Show them in the morning summary grouped by project
- Add a natural language command: when I say 'add task: buy groceries
  by Friday', create a Todoist task with the right due date
- When I say 'what should I work on next?', use Claude to look at my
  tasks, meetings, and energy level (morning = deep work, afternoon =
  meetings and admin) and suggest what to focus on"
```

**Session 4: The Chat Interface**

```bash
claude "Add a chat interface to the co-pilot. I want to be able to ask
things like:
- 'Summarize the emails from John this week'
- 'When is my next free 2-hour block this week?'
- 'Draft a reply to Sarah's email about the project timeline'
- 'Move my 3pm meeting to tomorrow if there is a free slot'

Use Claude for natural language understanding and route the commands
to the appropriate integrations (calendar, email, tasks).

For now, just handle the read-only queries. We will add write operations
(like actually moving meetings) later with proper confirmation."
```

**Session 5: Making It Useful Daily**

```bash
claude "I have been using the co-pilot for a week. Here is what I want to change:

1. The morning summary is too long. Limit it to:
   - Next 3 meetings only (with time and attendees)
   - Top 5 most important emails (use AI to rank by urgency)
   - Top 3 tasks due today

2. Add a 'daily review' command that I run at 5pm:
   - What meetings did I have today? Any action items I mentioned?
   - What tasks did I complete vs. what rolled over?
   - Any emails I flagged but did not respond to?

3. Add keyboard shortcuts for common actions:
   - Cmd+K to open the command palette
   - Cmd+Enter to send a message
   - Escape to dismiss

4. Store conversation history so I can ask 'What did we discuss yesterday
   about the marketing plan?'"
```

### MCP Integration Architecture

The co-pilot leverages MCP servers to access external services. Here is how the configuration looks:

```json
{
  "mcpServers": {
    "google-calendar": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-google-calendar"],
      "env": {
        "GOOGLE_CLIENT_ID": "...",
        "GOOGLE_CLIENT_SECRET": "...",
        "GOOGLE_REFRESH_TOKEN": "..."
      }
    },
    "gmail": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-gmail"],
      "env": {
        "GOOGLE_CLIENT_ID": "...",
        "GOOGLE_CLIENT_SECRET": "...",
        "GOOGLE_REFRESH_TOKEN": "..."
      }
    },
    "todoist": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-todoist"],
      "env": {
        "TODOIST_API_KEY": "..."
      }
    }
  }
}
```

### Why Vibe-Coding Works for Personal Tools

1. **You are the only user.** You do not need to handle edge cases for other people. If something breaks, you know how to work around it.

2. **Requirements evolve daily.** You discover what you actually need by using the tool. Detailed upfront specification would waste time.

3. **Speed matters more than polish.** A rough tool you use every day is more valuable than a polished tool you never finish building.

4. **Claude Code handles the boring parts.** API integrations, data formatting, and UI scaffolding are repetitive. Letting Claude handle them frees you to focus on the interesting design decisions.

5. **Iteration is the design process.** Each session builds on the last. The tool grows organically to match your workflow.

### Cautions About Vibe-Coding

- **Do not vibe-code production software.** This approach works for personal tools and prototypes. Production code needs tests, error handling, security review, and documentation.
- **Commit frequently.** When vibe-coding, it is easy to break things. Commit after each working session so you can roll back.
- **Read the code Claude generates.** Even for personal tools, understand what the code does. You are responsible for what runs on your machine.

---

## 9. Production Workflow Patterns

This section documents workflow patterns that experienced teams use when integrating Claude Code into their professional development process. These patterns are not project-specific — they apply to any codebase and any team size.

### Pattern 1: Feature Branch Workflow with Claude Code

This pattern integrates Claude Code into the standard Git feature branch workflow.

```bash
# 1. Create a feature branch
claude "Create a new branch called feature/user-notifications from the
latest main. Pull main first to make sure we are up to date."

# 2. Understand the requirements
claude "Read the issue description in docs/issues/notifications.md and
the existing notification code in src/services/. Give me a summary of
what needs to be built and what already exists."

# 3. Implement in focused increments
claude "Implement the email notification service as described in the
requirements. Follow the patterns in the existing SMS notification service."

# 4. Self-review before pushing
claude "Review all changes on this branch compared to main. Check for:
- Missing error handling
- Any TODO or FIXME comments I left
- Console.log statements that should be removed
- Any inconsistencies with the codebase patterns"

# 5. Write tests
claude "Write unit and integration tests for the new email notification
service. Follow the patterns in the existing tests for SMS notifications."

# 6. Run the full suite
claude "Run the entire test suite, the linter, and the type checker.
Fix any failures."

# 7. Commit and push
claude "Commit all changes with descriptive messages grouped by concern
(separate commits for the service, the tests, and any configuration changes).
Push to origin."

# 8. Create a PR
claude "Create a pull request. Generate a detailed description that includes:
- What was changed and why
- How to test the changes
- Any deployment considerations
- Screenshots if there are UI changes"
```

### Pattern 2: Hybrid Code Review (Human + AI)

This pattern uses Claude Code as the first reviewer, then a human reviewer, to create a thorough two-pass review process.

**Pass 1: AI Review (automated)**

The CI pipeline runs Claude Code on every PR (see Case Study 6 above). It checks for mechanical issues: security vulnerabilities, missing validation, test gaps, and style violations.

**Pass 2: Human Review (manual)**

The human reviewer focuses on issues the AI cannot evaluate:

- Does this approach align with our architectural direction?
- Does the business logic correctly implement the requirements?
- Is this the right abstraction, or will it cause problems as the system grows?
- Are there better libraries or patterns we should use instead?
- Does the PR description accurately reflect the changes?

**The handoff:**

The AI review comment is posted automatically. The human reviewer reads the AI review first, then focuses their attention on areas the AI could not cover. If the AI flagged issues, the human verifies whether they are valid before requesting changes.

```
Developer submits PR
        |
        v
  AI Review (automated)
  - Security checks
  - Validation checks
  - Test coverage checks
  - Style/pattern checks
        |
        v
  AI posts review comment
        |
        v
  Human Reviewer reads AI review
        |
        v
  Human Review (manual)
  - Architecture evaluation
  - Business logic correctness
  - Design decisions
  - Long-term maintainability
        |
        v
  Approve / Request Changes
```

### Pattern 3: Test-Driven Development with Claude Code

TDD with Claude Code follows the classic Red-Green-Refactor cycle, but with Claude writing most of the code:

```bash
# RED: Write a failing test
claude "Write a test for a function called calculateShippingCost that:
- Takes an order weight (kg), destination country, and shipping method
- Returns the cost in cents (integer)
- Test cases:
  - 1kg to US, standard: 500 cents
  - 1kg to US, express: 1200 cents
  - 5kg to UK, standard: 1500 cents
  - 0kg (empty order): should throw InvalidOrderError
  - Negative weight: should throw InvalidOrderError
Do NOT implement the function yet. The test should fail."

# GREEN: Implement the minimum code to pass
claude "Now implement calculateShippingCost to make all the tests pass.
Keep the implementation as simple as possible — no premature optimization."

# REFACTOR: Clean up
claude "The tests pass. Now refactor the implementation:
- Extract the rate table into a configuration file
- Add TypeScript types for the shipping method and country
- Make sure the function is easy to extend with new countries and methods
- Run the tests again to confirm nothing broke."
```

**Why TDD works well with Claude Code:**

- Claude can write thorough tests quickly, including edge cases you might not think of
- The test-first constraint prevents Claude from over-engineering the implementation
- The refactor step ensures the code is clean after it is correct
- You always have a safety net of passing tests

### Pattern 4: Documentation Generation as Part of the Dev Cycle

Instead of writing documentation as an afterthought, integrate it into every development task:

```bash
# After implementing a feature
claude "Generate documentation for the new shipping cost calculator:
1. JSDoc comments on all public functions
2. A README section explaining the rate table configuration
3. API documentation for the /api/shipping/calculate endpoint
4. A Mermaid diagram showing the calculation flow
Update the docs/ directory with any new documentation."
```

**Automation with hooks:** (Covered in Module 8, applied here)

You can use Claude Code hooks to automatically generate documentation on commit:

```json
{
  "hooks": {
    "post-commit": {
      "command": "claude -p 'Check if any public API functions in the committed files are missing JSDoc comments. If so, add them.' --dangerously-skip-permissions"
    }
  }
}
```

### Pattern 5: Continuous Refactoring with AI Assistance

Instead of scheduling "refactoring sprints," build refactoring into everyday work:

```bash
# When you touch a file, refactor it
claude "I am about to work on src/services/order.service.ts. Before I start
the new feature, analyze this file and suggest any quick refactoring wins:
- Functions longer than 30 lines that should be broken up
- Duplicated logic that should be extracted
- Missing error handling
- Outdated patterns that do not match our current conventions

Apply any low-risk improvements first, run the tests, then I will start
the new feature work."
```

**The Boy Scout Rule with Claude Code:** Leave every file cleaner than you found it. When Claude Code touches a file for a feature change, also ask it to clean up anything that is obviously messy. Over time, this keeps the codebase healthy without dedicated refactoring sprints.

### Pattern 6: Knowledge Capture Workflow

Use Claude Code to capture institutional knowledge that usually lives only in people's heads:

```bash
# After debugging a complex issue
claude "I just spent two hours debugging why the payment webhook handler
was silently dropping events. The root cause was that our retry logic
was swallowing a specific Stripe error code (card_declined_insufficient_funds)
and treating it as a permanent failure instead of a temporary one.

Document this:
1. Add a comment in the webhook handler explaining the Stripe error code behavior
2. Add an entry to docs/troubleshooting.md about webhook event dropping
3. Update CLAUDE.md with a note about Stripe error code handling conventions
4. Write a regression test that verifies we retry on this specific error code"
```

This pattern is powerful because it happens in the moment, when the context is fresh. Without Claude Code, developers often intend to document things "later" but never do.

---

## 10. Choose Your Project: Hands-On Exercise

It is time to build something. Choose one of the five projects from this module and build it end-to-end using Claude Code. This is the single most important exercise in the entire course.

### How to Choose

| If you want to... | Choose |
|---|---|
| Build a complete web application | Project 1: Full-Stack Todo App |
| Create a tool you will actually use daily | Project 2: CLI Todo Manager |
| Master backend architecture and security | Project 3: REST API with Auth |
| Learn refactoring skills for your job | Project 4: Legacy Codebase Refactoring |
| Work with AI/ML and modern architectures | Project 5: AI-Powered RAG Chatbot |

### Exercise Instructions

1. **Choose your project** from the table above.

2. **Create a new directory** for the project:
   ```bash
   mkdir ~/claude-code-project && cd ~/claude-code-project
   ```

3. **Initialize a CLAUDE.md** with your project conventions:
   ```bash
   claude "/init"
   ```
   Add your preferred language, framework choices, coding conventions, and any constraints.

4. **Follow the step-by-step guide** from the corresponding project section above. Use the incremental approach — do not try to build everything in one prompt.

5. **Document your experience:**
   - Which prompts worked well on the first try?
   - Which prompts needed refinement? What did you change?
   - Where did Claude Code surprise you (positively or negatively)?
   - How did you use `/compact` and `/clear` during the session?
   - What would you do differently next time?

6. **Commit your work** and review the final result:
   ```bash
   claude "Review the entire project we just built. Give me an honest
   assessment: what is production-ready and what needs more work?"
   ```

### Stretch Goals

If you finish your chosen project and want to go further:

- **Add CI/CD:** Set up a GitHub Actions pipeline that runs tests and linting on every push.
- **Add monitoring:** Integrate basic logging and error tracking.
- **Write a CLAUDE.md** that would let another developer (or your future self) use Claude Code to continue development on this project.
- **Try the AI review pattern:** Open a PR and use Claude Code to review your own changes before merging.

---

## 11. Key Takeaways

1. **Break projects into phases.** Even when Claude Code can build an entire application, you get better results by guiding it through focused phases: setup, data layer, business logic, UI, tests.

2. **Iterate, do not restart.** If Claude Code's first attempt is not perfect, refine it with follow-up prompts. Each iteration gets you closer. Restarting from scratch wastes the context Claude has built up.

3. **Always verify with tests.** After every significant change, ask Claude to run the test suite. This catches regressions immediately and builds confidence in the codebase.

4. **Use CLAUDE.md for project consistency.** A well-written CLAUDE.md file ensures that Claude Code follows your conventions across every session, whether you are working on the project for the first time or the hundredth.

5. **Legacy refactoring is Claude Code's superpower.** The ability to read an entire codebase, understand patterns, and apply consistent transformations across hundreds of files is something that would take a human days or weeks. Claude Code does it in hours.

6. **Hybrid human+AI workflows outperform either alone.** AI code review catches mechanical issues; human review catches design issues. AI generates boilerplate; humans validate architecture. The combination is more effective than either approach in isolation.

7. **Vibe-coding is legitimate for personal tools.** Rapid, conversational prototyping with Claude Code is a valid approach for building tools you use yourself. Just do not apply it to production team software.

8. **Capture knowledge in the moment.** When you debug an issue or learn something about the codebase, immediately ask Claude Code to document it. Knowledge that is not written down is lost.

9. **The Boy Scout Rule scales with AI.** "Leave every file better than you found it" becomes practical when Claude Code can clean up a file in seconds while you work on a feature.

10. **Choose patterns that match your team.** Not every pattern in this module fits every team. Start with one (like hybrid code review or TDD with Claude Code) and add more as your team gets comfortable.

---

## 12. Next Module

**[Module 10: Best Practices, Tips & What's Next >>>](../module-10-best-practices/README.md)**

In the final module, you will learn advanced best practices for Claude Code usage, tips for maximizing productivity, security considerations, cost optimization strategies, and a look at the future of agentic AI development tools. This module wraps up the course and prepares you for continued growth as a Claude Code power user.

---

<sub>**Claude Code from Zero to Mastery** | Module 9 of 10 | Real-World Projects & Case Studies</sub>
