# Module 10: Best Practices & Pro Hacks

> **Course:** The Complete Claude Code Course (Module 10 of 10)
>
> **Duration:** ~120 minutes
>
> **Prerequisites:** Modules 1-9 completed. You should be comfortable with interactive and headless modes, CLAUDE.md, sub-agents, MCP servers, skills, hooks, and real-world project workflows.

---

## Learning Objectives

By the end of this module, you will be able to:

- **Master** pro-level Claude Code techniques used by top engineers
- **Optimize** your workflow for maximum productivity and minimum cost
- **Apply** advanced tips, hacks, and patterns from the community
- **Implement** security best practices to protect your projects and credentials
- **Manage** costs effectively through strategic token and context management
- **Lead** your team in adopting Claude Code with standardized workflows
- **Avoid** the most common pitfalls that trip up new and intermediate users

---

## Table of Contents

1. [The Top 25 Claude Code Pro Hacks](#1-the-top-25-claude-code-pro-hacks)
2. [Cost Optimization Strategies](#2-cost-optimization-strategies)
3. [Security Best Practices](#3-security-best-practices)
4. [Team Workflow Best Practices](#4-team-workflow-best-practices)
5. [Performance Optimization](#5-performance-optimization)
6. [Common Pitfalls and How to Avoid Them](#6-common-pitfalls-and-how-to-avoid-them)
7. [Advanced Configuration](#7-advanced-configuration)
8. [The Future of Agentic Coding](#8-the-future-of-agentic-coding)
9. [Community Resources](#9-community-resources)
10. [Course Conclusion](#10-course-conclusion)
11. [Final Assessment](#11-final-assessment)
12. [Module Index](#12-module-index)

---

## 1. The Top 25 Claude Code Pro Hacks

These are the techniques that separate casual users from power users. Each hack has been refined by engineers who use Claude Code daily across production codebases. They are organized into five categories.

---

### Prompt Engineering Hacks

#### Hack #1: Use "think step by step" for complex problems

When you face a problem that requires multi-step reasoning — debugging a race condition, designing a data model, planning a refactor — explicitly ask Claude Code to think through the problem before acting.

```bash
# Without structured thinking (Claude may jump to a quick fix)
> fix the race condition in the order processing system

# With structured thinking (Claude reasons through the problem first)
> think step by step about the race condition in the order processing system.
  First, identify all shared mutable state. Then trace the concurrent access
  patterns. Finally, implement the fix with proper synchronization.
```

**Why it works:** Claude Code's extended thinking mode activates deeper reasoning. When you explicitly request step-by-step analysis, Claude is more likely to identify root causes rather than applying surface-level patches. This is especially valuable for:

- Debugging concurrency issues
- Designing database schemas
- Planning multi-file refactors
- Architecture decisions with trade-offs

```bash
# Real-world example: debugging a memory leak
> think step by step about the memory leak in our WebSocket server.
  1. First, identify all event listeners that are registered.
  2. Then check which ones are properly cleaned up on disconnect.
  3. Trace object references that might prevent garbage collection.
  4. Implement the fix and add a test that verifies cleanup.
```

---

#### Hack #2: Provide file paths explicitly

Do not make Claude Code search for things you already know the location of. Every search costs tokens and time. Be specific.

```bash
# Vague (Claude has to search the codebase)
> fix the login bug

# Specific (Claude goes directly to the right place)
> fix the bug in src/auth/login.ts:42 where the password hash
  comparison uses == instead of a timing-safe comparison
```

**The line-number trick:** If you know the exact line, include it. Claude Code will focus its analysis on that region of the file, saving context and producing faster, more accurate fixes.

```bash
# Multi-file specificity
> the validation in src/api/routes/users.ts:88 is not matching
  the schema defined in src/models/user.schema.ts:15-30.
  Update the route validation to match the schema exactly.
```

**When to be vague vs. specific:**
- Be **specific** when you know what the problem is and where it lives
- Be **vague** when you want Claude Code to explore and discover issues (e.g., `"find security vulnerabilities in the auth module"`)

---

#### Hack #3: Use constraints to control scope

Constraints prevent Claude Code from making well-intentioned but unwanted changes. They act as guardrails on the agent's autonomy.

```bash
# Without constraints (Claude might refactor half the codebase)
> improve the error handling in the API

# With constraints (Claude makes targeted changes)
> improve the error handling in src/api/routes/orders.ts
  without changing the public API signatures, without modifying
  any existing tests, and without adding new dependencies
```

**Common constraint patterns:**

```bash
# Preserve backward compatibility
> "fix this without changing the public API"

# Limit file scope
> "only modify files in the src/auth/ directory"

# Restrict approaches
> "fix this without adding any new npm packages"

# Preserve behavior
> "refactor this function but keep the input/output contract identical"

# Style constraints
> "implement this using functional programming patterns, no classes"
```

**Power move — combining constraints:**

```bash
> add rate limiting to the /api/upload endpoint.
  Constraints:
  - Do not add new dependencies (use built-in Node.js features)
  - Do not modify the existing middleware chain order
  - Do not change the response format for successful requests
  - Add tests that cover the rate limit being hit and not hit
  - Follow the error response pattern in src/api/middleware/error-handler.ts
```

---

#### Hack #4: Reference patterns from your own codebase

Instead of describing what you want from scratch, point Claude Code at an existing implementation and say "do it like that." This produces code that is stylistically consistent with your project.

```bash
# Without a reference (Claude uses its own conventions)
> create a new API controller for the products resource

# With a reference (Claude follows your established patterns)
> create a new API controller for the products resource.
  Follow the exact same pattern used in src/controllers/users.controller.ts
  including the error handling, validation, response formatting,
  and logging approach.
```

**This works for:**

```bash
# Test patterns
> "write tests for the payment service following the pattern in
  tests/services/user.service.test.ts"

# Component patterns
> "create a ProductCard component following the same pattern as
  src/components/UserCard.tsx including the props interface,
  styling approach, and accessibility attributes"

# Migration patterns
> "create a migration for the orders table following the pattern
  in migrations/001_create_users.sql"
```

---

#### Hack #5: Be explicit about scope

Tell Claude Code exactly which functions, classes, or sections to touch. This prevents scope creep where Claude "helpfully" refactors adjacent code.

```bash
# Too broad
> fix the handleSubmit function

# Perfectly scoped
> in src/components/CheckoutForm.tsx, only modify the handleSubmit
  function (lines 45-78). The bug is that it does not await the
  API call before clearing the cart state. Fix the async/await
  usage within handleSubmit only. Do not modify any other function
  in this file.
```

**Pro tip — scope by layer:**

```bash
# Database layer only
> "add soft-delete support. Only modify the database models and
  migration files. Do not change controllers, routes, or services."

# Service layer only
> "add caching to the ProductService.getById method. Only modify
  src/services/product.service.ts. The controller and routes
  should not change at all."
```

---

### Workflow Hacks

#### Hack #6: Use /compact before complex tasks to maximize context

The context window is your most precious resource. Before starting a complex, multi-step task, compact the conversation to free up space for the work ahead.

```bash
# Start a session, do some exploration
> explain the authentication flow in this project
> what testing framework does this project use?
> show me the database schema

# Now compact before the big task
> /compact

# Now you have maximum context for the complex work
> refactor the entire authentication system from session-based
  to JWT-based tokens, updating all middleware, routes, tests,
  and documentation
```

**When to compact:**
- Before starting a major refactor
- After an exploratory conversation that consumed a lot of context
- When you notice Claude Code starting to forget earlier parts of the conversation
- Before asking Claude Code to work across many files simultaneously

**Pro tip:** You can provide a focus topic when compacting:

```bash
> /compact focus on the authentication refactor we discussed
```

This tells Claude Code what to preserve and what to discard from the conversation history.

---

#### Hack #7: Use --continue to resume where you left off

If your session ends (timeout, terminal crash, intentional exit), you do not have to start over. The `--continue` flag picks up right where you left off.

```bash
# Your session ended in the middle of a refactor
$ claude --continue

# You're back in the same conversation with full context
> continue with the database migration we were working on
```

**Use cases:**
- Resuming after a break or meeting
- Recovering from a terminal crash
- Picking up the next morning where you left off yesterday
- Continuing after reviewing Claude Code's changes in your editor

```bash
# Continue the most recent session
$ claude --continue

# You can also combine with a prompt
$ claude --continue "now run the tests for what we just changed"
```

---

#### Hack #8: Pipe error output directly into Claude Code

When a test, build, or linter fails, do not copy-paste the error manually. Pipe it directly into Claude Code.

```bash
# Pipe test failures directly
$ npm test 2>&1 | claude -p "fix these test failures"

# Pipe build errors
$ npm run build 2>&1 | claude -p "fix these build errors"

# Pipe linter output
$ eslint src/ 2>&1 | claude -p "fix all these linting issues"

# Pipe TypeScript errors
$ npx tsc --noEmit 2>&1 | claude -p "fix these TypeScript type errors"

# Pipe a specific failing test
$ npm test -- --grep "user authentication" 2>&1 | claude -p "fix this failing test"
```

**Why this is better than copy-paste:**
- You get the **exact** error output, not a paraphrase
- It includes all context: file paths, line numbers, stack traces
- No risk of accidentally truncating important details
- It is scriptable and repeatable

**Advanced piping patterns:**

```bash
# Fix errors, then verify the fix
$ npm test 2>&1 | claude -p "fix these failures" && npm test

# Chain multiple error sources
$ (npm run lint && npm run typecheck && npm test) 2>&1 | \
  claude -p "fix all of these issues in priority order"
```

---

#### Hack #9: Chain commands for multi-step workflows

Use shell operators to build automated workflows that combine Claude Code with other tools.

```bash
# Find bugs, then fix them
$ claude -p "find potential bugs in src/services/" && \
  claude -p "fix the bugs you identified in the previous analysis"

# Generate code, then test it
$ claude -p "add input validation to all API routes" && npm test

# Review, fix, and verify
$ claude -p "review src/auth/ for security issues" > review.txt && \
  claude -p "fix the issues described in review.txt" && \
  npm test && \
  rm review.txt
```

**Conditional chaining with error handling:**

```bash
# Only continue if the previous step succeeded
$ claude -p "write tests for the new feature" && \
  npm test || \
  claude -p "the tests are failing, fix them"

# Loop until tests pass (use with caution, set a limit)
$ for i in 1 2 3; do
    npm test 2>&1 | claude -p "fix these test failures" && break
  done
```

---

#### Hack #10: Use headless mode for scripting

The `-p` flag and `--output-format` options make Claude Code a programmable tool you can integrate into scripts, CI/CD pipelines, and automation.

```bash
# Basic headless mode
$ claude -p "explain the purpose of this project" --output-format text

# JSON output for programmatic processing
$ claude -p "list all API endpoints in this project" --output-format json

# Use in a shell script
#!/bin/bash
REVIEW=$(claude -p "review this PR for security issues" --output-format text)
if echo "$REVIEW" | grep -q "CRITICAL"; then
  echo "Security review failed!"
  exit 1
fi
echo "Security review passed."

# Use in CI/CD
# .github/workflows/review.yml
# - name: AI Code Review
#   run: |
#     RESULT=$(claude -p "review the changes in this PR" --output-format text)
#     echo "$RESULT" >> $GITHUB_STEP_SUMMARY
```

**Combining headless mode with other tools:**

```bash
# Generate documentation automatically
$ claude -p "generate API documentation for all endpoints in src/routes/" \
  --output-format text > docs/api-reference.md

# Automated code review
$ git diff HEAD~1 | claude -p "review these changes for:
  1. Security issues
  2. Performance problems
  3. Missing error handling
  4. Missing tests" --output-format text
```

---

### CLAUDE.md Hacks

#### Hack #11: Include your preferred error handling patterns

Your CLAUDE.md should codify your project's error handling philosophy so every piece of generated code follows it consistently.

```markdown
# CLAUDE.md

## Error Handling Patterns

### API Errors
Always use the AppError class for API errors:
```typescript
// DO THIS:
throw new AppError('User not found', 404, 'USER_NOT_FOUND');

// NOT THIS:
throw new Error('User not found');
res.status(404).json({ error: 'not found' });
```

### Async Error Handling
Always use try/catch with specific error types:
```typescript
try {
  const user = await userService.findById(id);
} catch (error) {
  if (error instanceof NotFoundError) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  if (error instanceof ValidationError) {
    throw new AppError(error.message, 400, 'VALIDATION_ERROR');
  }
  // Re-throw unexpected errors
  throw error;
}
```

### Never Swallow Errors
```typescript
// NEVER DO THIS:
try { riskyOperation(); } catch (e) { /* silent */ }

// ALWAYS DO THIS:
try { riskyOperation(); } catch (e) { logger.error('Operation failed', { error: e }); throw e; }
```
```

---

#### Hack #12: List "DO NOT" rules explicitly

Negative instructions are just as important as positive ones. They prevent Claude Code from introducing patterns you have deliberately avoided.

```markdown
# CLAUDE.md

## DO NOT Rules

### TypeScript
- Do NOT use `any` type. Use `unknown` with type guards or proper generics.
- Do NOT use `enum`. Use `as const` objects instead.
- Do NOT use default exports. Use named exports exclusively.
- Do NOT use `var`. Use `const` by default, `let` only when reassignment is needed.
- Do NOT use non-null assertions (`!`). Use proper null checks.

### React
- Do NOT use class components. Use function components with hooks.
- Do NOT use `useEffect` for data fetching. Use React Query / SWR.
- Do NOT use inline styles. Use CSS modules or Tailwind classes.
- Do NOT create components longer than 150 lines. Extract sub-components.

### Database
- Do NOT write raw SQL in route handlers. Use the repository pattern.
- Do NOT use `SELECT *`. Always specify column names explicitly.
- Do NOT delete data. Use soft deletes with a `deleted_at` column.

### Git
- Do NOT commit directly to main. Always use feature branches.
- Do NOT include generated files in commits.
```

---

#### Hack #13: Include architecture decision records (ADRs)

When Claude Code understands *why* you made certain choices, it makes better decisions about new code.

```markdown
# CLAUDE.md

## Architecture Decision Records

### ADR-001: Repository Pattern for Data Access
**Decision:** All database access goes through repository classes.
**Context:** We need to abstract database queries for testability.
**Consequences:** Every model has a corresponding repository in `src/repositories/`.
Services inject repositories, never use the ORM directly.

### ADR-002: Event-Driven Communication Between Services
**Decision:** Services communicate via events, not direct method calls.
**Context:** We need loose coupling for future microservice extraction.
**Consequences:** Use `EventEmitter` via `src/lib/events.ts`.
Services emit events after mutations. Other services subscribe to events.
Never import a service into another service directly.

### ADR-003: API Versioning via URL Path
**Decision:** All API routes are versioned: `/api/v1/`, `/api/v2/`.
**Context:** We have mobile clients that cannot be force-updated.
**Consequences:** New breaking changes go in a new version.
Old versions are maintained until all clients migrate.
Route files: `src/routes/v1/`, `src/routes/v2/`.
```

---

#### Hack #14: Add example code snippets for common patterns

Instead of describing patterns in prose, show Claude Code exactly what good code looks like in your project.

```markdown
# CLAUDE.md

## Code Patterns

### Creating a New API Endpoint
```typescript
// src/routes/v1/products.ts
import { Router } from 'express';
import { validate } from '@/middleware/validate';
import { authenticate } from '@/middleware/auth';
import { createProductSchema } from '@/schemas/product.schema';
import { ProductService } from '@/services/product.service';

const router = Router();

router.post(
  '/',
  authenticate,
  validate(createProductSchema),
  async (req, res, next) => {
    try {
      const product = await ProductService.create(req.body, req.user.id);
      res.status(201).json({ data: product });
    } catch (error) {
      next(error);
    }
  }
);

export { router as productRoutes };
```

### Creating a New Service
```typescript
// src/services/product.service.ts
import { ProductRepository } from '@/repositories/product.repository';
import { CreateProductDto } from '@/dtos/product.dto';
import { AppError } from '@/lib/errors';
import { events } from '@/lib/events';

export class ProductService {
  static async create(data: CreateProductDto, userId: string) {
    const product = await ProductRepository.create({ ...data, createdBy: userId });
    events.emit('product.created', { product, userId });
    return product;
  }
}
```
```

---

#### Hack #15: Document your git commit message format

Standardize commit messages so Claude Code's git operations match your team's conventions.

```markdown
# CLAUDE.md

## Git Commit Conventions

### Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- feat: New feature
- fix: Bug fix
- refactor: Code refactoring (no feature change, no bug fix)
- test: Adding or updating tests
- docs: Documentation changes
- chore: Build process, tooling, dependency updates
- perf: Performance improvements

### Rules
- Subject line: max 72 characters, imperative mood, no period at end
- Body: explain WHY, not WHAT (the diff shows what changed)
- Footer: reference issue numbers (e.g., "Closes #123")

### Examples
```
feat(auth): add JWT token refresh endpoint

Users with expired access tokens can now exchange their refresh
token for a new access token without re-authenticating.

Closes #456
```

```
fix(orders): prevent duplicate order submission

Added idempotency key check to the order creation endpoint.
Previously, network retries could result in duplicate orders
being created for the same purchase intent.

Fixes #789
```
```

---

### Context Hacks

#### Hack #16: Start sessions with a structured onboarding prompt

The first prompt in a session sets the tone. A well-structured opening prompt gives Claude Code the context it needs to be effective immediately.

```bash
# Generic start (Claude has minimal context)
> help me fix a bug

# Structured start (Claude has full context immediately)
> read CLAUDE.md first, then read src/services/payment.service.ts
  and src/routes/v1/payments.ts. I need to fix a bug where
  refunds over $1000 are silently failing. The error is in the
  PaymentService.processRefund method.
```

**Templates for common session types:**

```bash
# Bug fix session
> read CLAUDE.md. Then read [file]. The bug is [description].
  The expected behavior is [expected]. The actual behavior is [actual].
  Here is the error message: [exact error].

# Feature development session
> read CLAUDE.md. I need to implement [feature]. It should follow
  the same pattern as [existing similar feature]. The requirements
  are: [requirements].

# Refactoring session
> read CLAUDE.md. I need to refactor [component/module].
  The goal is [goal]. Constraints: [constraints].
  Start by understanding the current implementation, then propose
  a plan before making changes.
```

---

#### Hack #17: Use @file mentions to load specific context

Instead of asking Claude Code to search for files, directly reference them to load them into context efficiently.

```bash
# Load specific files into context
> look at @src/models/user.ts and @src/services/user.service.ts
  and add email verification functionality

# Reference test files for context
> the test in @tests/auth.test.ts is failing on line 45.
  Look at @src/auth/handler.ts to fix the implementation.

# Reference configuration files
> update @docker-compose.yml to add a Redis service, then update
  @src/config/cache.ts to connect to it
```

**When @file mentions are especially valuable:**
- When files are deep in the directory tree
- When file names are ambiguous (multiple files with similar names)
- When you need Claude Code to cross-reference specific files

---

#### Hack #18: Provide error messages verbatim

Never paraphrase error messages. The exact text matters because it contains file paths, line numbers, stack traces, and error codes that Claude Code can use for precise diagnosis.

```bash
# Bad: paraphrased error
> the database connection is failing with some timeout error

# Good: exact error message
> I am getting this exact error:
  Error: connect ETIMEDOUT 10.0.0.5:5432
    at TCPConnectWrap.afterConnect [as oncomplete] (net.js:1141:16)
    at processTicksAndRejections (internal/process/task_queues.js:97:5)
  From connection pool in src/database/pool.ts:23
  Environment: production
  Started happening after deploying commit abc123
```

**Pro tip:** Pipe errors directly from your terminal (see Hack #8) to guarantee verbatim accuracy.

---

#### Hack #19: Include relevant test output when debugging

Tests are one of the best sources of debugging context. When a test fails, give Claude Code the full test output.

```bash
# Run the failing test and share the output
> I ran `npm test -- --grep "payment processing"` and got this output:
>
> FAIL src/services/__tests__/payment.test.ts
>   Payment Processing
>     x should process refunds correctly (45ms)
>
>   Expected: { status: 'refunded', amount: 100.00 }
>   Received: { status: 'pending', amount: 0 }
>
>   at Object.<anonymous> (src/services/__tests__/payment.test.ts:67:5)
>
> Fix the implementation so this test passes.
```

Alternatively, use piping (Hack #8):

```bash
$ npm test -- --grep "payment" 2>&1 | claude -p "fix the failing test"
```

---

#### Hack #20: Use "explain your reasoning" for complex decisions

When Claude Code makes architectural or design decisions, ask it to justify its choices. This helps you verify the reasoning and learn from it.

```bash
# Without reasoning request
> choose a caching strategy for the product catalog

# With reasoning request
> choose a caching strategy for the product catalog.
  Explain your reasoning: why this approach over alternatives,
  what trade-offs are involved, what the cache invalidation
  strategy should be, and how it handles cache stampede.
```

**Use this pattern for:**
- Architecture decisions
- Library/tool selection
- Performance optimization strategies
- Security-related choices
- Database schema design

---

### Advanced Hacks

#### Hack #21: Create project-specific slash commands

Custom slash commands (skills) turn multi-step workflows into single commands. Build them for tasks you repeat regularly.

```markdown
<!-- .claude/commands/review.md -->
# Code Review

Review the following files for:
1. Security vulnerabilities (injection, XSS, CSRF)
2. Performance issues (N+1 queries, missing indexes)
3. Error handling gaps (unhandled promises, swallowed errors)
4. Test coverage (missing edge cases, missing error cases)
5. Code style (naming, structure, patterns)

Focus on: $ARGUMENTS

Provide a structured report with severity levels:
- CRITICAL: Must fix before merge
- WARNING: Should fix, but not blocking
- INFO: Suggestion for improvement
```

```markdown
<!-- .claude/commands/new-endpoint.md -->
# Create New API Endpoint

Create a new REST API endpoint for the resource: $ARGUMENTS

Follow these steps:
1. Read CLAUDE.md for project conventions
2. Read src/routes/v1/users.ts as the reference pattern
3. Create the route file in src/routes/v1/
4. Create the service in src/services/
5. Create the DTOs in src/dtos/
6. Create the tests in src/routes/v1/__tests__/
7. Register the route in src/routes/v1/index.ts
8. Run the tests to verify everything works
```

Usage:

```bash
> /project:review src/auth/
> /project:new-endpoint products
```

---

#### Hack #22: Use sub-agents for parallel exploration

When debugging complex problems, leverage sub-agents to explore multiple hypotheses simultaneously. This saves time because you do not have to investigate each possibility sequentially.

```bash
# Instead of checking one thing at a time, explore in parallel
> investigate why the API response time has degraded.
  Use sub-agents to check these in parallel:
  1. Database query performance (check for missing indexes, slow queries)
  2. Memory usage patterns (check for leaks, excessive allocation)
  3. Network calls to external services (check for timeouts, retries)
  4. Application-level issues (check for N+1 queries, excessive logging)
  Report findings from all investigations, then recommend a fix.
```

**Sub-agent patterns:**

```bash
# Parallel code review
> review the changes across all modified files. Use sub-agents
  to review each file independently, then compile a unified report.

# Parallel test analysis
> analyze test coverage for the auth, payments, and users modules
  in parallel using sub-agents. Identify gaps in each.

# Parallel dependency audit
> use sub-agents to check each of our major dependencies for
  known vulnerabilities, available updates, and deprecation notices.
```

---

#### Hack #23: Set up MCP servers for database and API access

MCP (Model Context Protocol) servers give Claude Code direct access to external data sources, eliminating the need to manually copy-paste query results.

```json
// .claude/settings.json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "DATABASE_URL": "postgresql://dev:dev@localhost:5432/myapp_dev"
      }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/docs"]
    }
  }
}
```

**With MCP servers configured, Claude Code can:**

```bash
# Query the database directly
> check the users table for accounts created in the last 24 hours
  that have not verified their email

# Interact with GitHub
> check the open issues labeled "bug" and summarize them

# Read external documentation
> read the API documentation in /docs and generate TypeScript types
  that match the documented schemas
```

**Important:** Only connect MCP servers to development databases. See the Security section for details.

---

#### Hack #24: Use hooks for automated quality enforcement

Hooks run custom scripts at key points in Claude Code's workflow, automating checks that you would otherwise do manually.

```json
// .claude/settings.json
{
  "hooks": {
    "postEditFile": {
      "command": "npx prettier --write $FILE && npx eslint --fix $FILE",
      "description": "Auto-format and lint after every file edit"
    },
    "preCommit": {
      "command": "npm test -- --bail",
      "description": "Run tests before any commit"
    },
    "postCommand": {
      "command": "bash .claude/hooks/security-check.sh",
      "description": "Check for accidentally committed secrets"
    }
  }
}
```

**Hook use cases:**
- Auto-format code after every edit (Prettier, Black, gofmt)
- Run linting after every file modification
- Run tests before every commit
- Check for secrets or credentials in staged files
- Validate that generated code meets project standards
- Update import indexes after new files are created

---

#### Hack #25: Build a personal skills library for cross-project use

Create a `~/.claude/commands/` directory with skills that work across all your projects. These become your personal toolkit.

```markdown
<!-- ~/.claude/commands/debug.md -->
# Systematic Debugging

Debug the issue: $ARGUMENTS

Follow this systematic approach:
1. Reproduce: Identify the steps to reproduce the issue
2. Isolate: Narrow down which component/function is causing it
3. Hypothesize: Form 2-3 hypotheses about the root cause
4. Test: Check each hypothesis using code reading and test execution
5. Fix: Implement the fix for the confirmed root cause
6. Verify: Run tests to confirm the fix works
7. Prevent: Add a test case that would catch this regression
```

```markdown
<!-- ~/.claude/commands/security-audit.md -->
# Security Audit

Perform a security audit on: $ARGUMENTS

Check for:
- [ ] SQL injection vulnerabilities
- [ ] XSS vulnerabilities
- [ ] CSRF protection
- [ ] Authentication bypass
- [ ] Authorization flaws (broken access control)
- [ ] Sensitive data exposure
- [ ] Missing input validation
- [ ] Insecure dependencies (check package.json / requirements.txt)
- [ ] Hardcoded secrets or credentials
- [ ] Missing rate limiting
- [ ] Insecure direct object references
- [ ] Missing security headers

Rate each finding: CRITICAL / HIGH / MEDIUM / LOW
Provide remediation steps for each finding.
```

```markdown
<!-- ~/.claude/commands/document.md -->
# Generate Documentation

Generate comprehensive documentation for: $ARGUMENTS

Include:
1. Overview: What does this module/function/class do?
2. API Reference: All public methods/functions with parameters and return types
3. Usage Examples: At least 3 real-world usage examples
4. Error Handling: What errors can occur and how to handle them
5. Configuration: Any configurable options
6. Dependencies: What this depends on and what depends on it
```

Usage (available in any project):

```bash
> /user:debug the checkout process hangs when applying discount codes
> /user:security-audit src/auth/
> /user:document src/services/payment.service.ts
```

---

## 2. Cost Optimization Strategies

Claude Code charges based on token usage — both input tokens (what Claude reads) and output tokens (what Claude writes). Understanding and managing costs is essential for sustainable daily use.

### Understanding Token Usage and Pricing

```
Tokens are the fundamental unit of LLM consumption.
Roughly: 1 token ~ 4 characters ~ 0.75 words

A typical Claude Code session might use:
- Reading a file:         ~500-5,000 tokens (depending on file size)
- Writing code:           ~200-2,000 tokens per file modified
- Running a command:      ~100-500 tokens for the command output
- Conversation context:   Accumulates with every message exchange

Pricing varies by model:
- Claude Sonnet: Lower cost per token, ideal for routine tasks
- Claude Opus:   Higher cost per token, ideal for complex reasoning
```

### Use /cost to Monitor Spending

Check your token usage throughout a session to stay aware of consumption:

```bash
# Check current session cost
> /cost

# Example output:
# Session tokens: 45,230 input / 12,450 output
# Estimated cost: $0.32
# Context window: 62% utilized
```

**Best practice:** Check `/cost` periodically during long sessions. If costs are climbing faster than expected, compact the conversation or start a fresh session.

### Use /compact to Reduce Context Size

The context window accumulates everything — your prompts, Claude's responses, file contents, command outputs. Compacting summarizes this history to free up space and reduce token usage.

```bash
# Compact the conversation
> /compact

# Compact with a focus area (preserves relevant context)
> /compact focus on the database migration changes
```

**When to compact:**
- Before starting a new task within the same session
- When context usage exceeds 50-60%
- After long debugging sessions with lots of output
- When Claude Code starts "forgetting" earlier context

### Choose the Right Model for the Task

Not every task requires the most powerful model. Match the model to the complexity of the work.

```bash
# Routine tasks: use Sonnet (faster, cheaper)
$ claude --model sonnet "fix the typo on line 42 of README.md"
$ claude --model sonnet "add the missing import for useState"
$ claude --model sonnet "rename the variable 'x' to 'userCount'"

# Complex tasks: use Opus (deeper reasoning)
$ claude --model opus "design the database schema for a multi-tenant SaaS app"
$ claude --model opus "refactor the payment system to support multiple currencies"
$ claude --model opus "find and fix the race condition in the job queue"
```

**General rule:**
- **Sonnet** for: typo fixes, simple refactors, boilerplate generation, test writing, formatting, linting fixes
- **Opus** for: architecture design, complex debugging, security analysis, performance optimization, multi-file refactors with tricky logic

### Use Headless Mode Efficiently for Batch Operations

Headless mode (`-p`) avoids the overhead of interactive conversation. Use it for well-defined, self-contained tasks.

```bash
# Batch process multiple files efficiently
$ for file in src/services/*.ts; do
    claude -p "add JSDoc comments to all exported functions in $file" \
      --model sonnet
  done

# One-shot tasks avoid conversational overhead
$ claude -p "update all copyright headers to 2026" --model sonnet
```

### Set --max-turns to Limit Runaway Sessions

Prevent Claude Code from entering long loops by capping the number of turns it can take.

```bash
# Limit to 10 turns (prevents runaway token usage)
$ claude -p "fix the failing tests" --max-turns 10

# For simple tasks, 3-5 turns is usually enough
$ claude -p "add input validation" --max-turns 5
```

**Without limits, Claude Code may:**
- Enter a fix-break-fix loop on tests
- Keep exploring when it should ask for help
- Consume thousands of tokens on a rabbit-hole investigation

### Craft Precise Prompts to Reduce Back-and-Forth

Vague prompts lead to clarification questions, which cost tokens in both directions. A precise first prompt often gets the job done in one exchange.

```bash
# Vague: may require 3-4 back-and-forth exchanges ($$$)
> fix the bug

# Precise: often resolved in a single exchange ($)
> fix the bug in src/auth/login.ts:42 where the bcrypt.compare
  call is not awaited, causing the function to always return true.
  The fix should await the comparison and return the boolean result.
  Run the auth tests after fixing to verify.
```

### Use /clear Between Unrelated Tasks

When switching to a completely different task, clear the context rather than carrying irrelevant history forward.

```bash
# Finished working on auth, now moving to payments
> /clear

# Fresh context for the new task
> I need to add Stripe webhook handling for subscription events...
```

**Cost comparison:**

| Approach | Tokens Used | Relative Cost |
|----------|-------------|---------------|
| One long session, no compacting | 200,000+ | $$$$ |
| Compact between tasks | ~80,000 | $$ |
| Clear between unrelated tasks | ~50,000 | $ |
| Separate sessions per task | ~40,000 | $ |

---

## 3. Security Best Practices

Claude Code has significant power: it reads files, writes code, and executes shell commands. With that power comes the responsibility to use it securely.

### Never Put API Keys in CLAUDE.md

CLAUDE.md is typically committed to version control. Never include secrets in it.

```markdown
<!-- BAD: secrets in CLAUDE.md (will be committed to git!) -->
## Configuration
API_KEY=sk-live-abc123xyz
DATABASE_URL=postgresql://admin:password123@prod-db:5432/myapp
STRIPE_SECRET=sk_live_...

<!-- GOOD: reference environment variables -->
## Configuration
- API keys are stored in `.env` (gitignored)
- Use `process.env.API_KEY` to access them
- See `.env.example` for required variables
- Never hardcode secrets in source files
```

**Your `.gitignore` should always include:**

```
.env
.env.local
.env.production
*.pem
*.key
credentials.json
service-account.json
```

### Review Claude Code's File Edits Before Committing

Claude Code is powerful but not infallible. Always review what it changed before committing to version control.

```bash
# After Claude Code makes changes, review them
$ git diff

# Review specific files
$ git diff src/auth/

# Use a side-by-side diff tool
$ git difftool

# Only stage changes you have reviewed
$ git add -p  # Interactive staging, review each hunk
```

**Review checklist:**
- [ ] No hardcoded secrets or credentials
- [ ] No commented-out code left behind
- [ ] No TODO comments that should be addressed
- [ ] No overly broad permissions or access controls
- [ ] No disabled security features (CORS, CSRF, auth checks)
- [ ] No unnecessary file permission changes
- [ ] Error handling is present and appropriate
- [ ] Input validation is present on user-facing inputs

### Use Permission Settings to Restrict Dangerous Operations

Configure Claude Code's permissions to match the principle of least privilege.

```json
// .claude/settings.json
{
  "permissions": {
    "allow": [
      "Read",
      "Glob",
      "Grep",
      "Bash(npm test)",
      "Bash(npm run lint)",
      "Bash(npm run build)",
      "Bash(git status)",
      "Bash(git diff)",
      "Bash(git log)"
    ],
    "deny": [
      "Bash(rm -rf *)",
      "Bash(curl *)",
      "Bash(wget *)",
      "Bash(chmod 777 *)",
      "Bash(sudo *)",
      "Bash(ssh *)",
      "Bash(scp *)",
      "Bash(docker rm *)",
      "Bash(kubectl delete *)"
    ]
  }
}
```

### Be Careful with --dangerously-skip-permissions

This flag disables all permission prompts. It exists for CI/CD automation where no human is present to approve actions.

```bash
# ONLY use in controlled CI/CD environments
$ claude -p "run the test suite" --dangerously-skip-permissions

# NEVER use for general development
# This gives Claude Code unrestricted access to your system!
$ claude --dangerously-skip-permissions  # <-- DO NOT do this casually
```

**When it is acceptable:**
- In a sandboxed CI/CD container that gets destroyed after the run
- In a Docker container with limited filesystem access
- In automated pipelines with restricted network access

**When it is NOT acceptable:**
- On your development machine with access to production credentials
- On a shared server with other users' data
- In any environment connected to production systems

### Audit MCP Server Permissions

MCP servers extend Claude Code's capabilities, but they also extend its attack surface.

```bash
# Review what MCP servers are configured
$ cat .claude/settings.json | jq '.mcpServers'

# Ask yourself for each server:
# 1. What data can this server access?
# 2. What actions can it take?
# 3. Is it using read-only access where possible?
# 4. Are credentials scoped to the minimum required permissions?
```

**Best practices for MCP servers:**
- Use read-only database credentials for query-only servers
- Scope API tokens to the minimum required permissions
- Use development/staging credentials, never production
- Review MCP server source code before installing third-party servers
- Remove MCP servers you no longer use

### Do Not Give Claude Code Access to Production Databases

This is a hard rule. Claude Code should never connect to production data.

```bash
# WRONG: production database connection
"DATABASE_URL": "postgresql://admin:secret@prod-db.company.com:5432/production"

# RIGHT: development database connection
"DATABASE_URL": "postgresql://dev:dev@localhost:5432/myapp_development"

# RIGHT: staging database connection (with read-only access)
"DATABASE_URL": "postgresql://readonly:staging@staging-db:5432/myapp_staging"
```

**Why this matters:**
- Claude Code can execute arbitrary SQL through MCP servers
- A poorly-formed query could delete or corrupt production data
- Even read access to production may expose sensitive customer data
- Compliance frameworks (SOC2, HIPAA, GDPR) may prohibit AI access to production data

### Use Hooks to Block Dangerous Bash Commands

Create pre-execution hooks that catch dangerous commands before they run.

```bash
#!/bin/bash
# .claude/hooks/safety-check.sh

COMMAND="$1"

# Block destructive commands
if echo "$COMMAND" | grep -qE 'rm\s+-rf\s+/|drop\s+database|truncate\s+table'; then
  echo "BLOCKED: Destructive command detected: $COMMAND"
  exit 1
fi

# Block production access
if echo "$COMMAND" | grep -qE 'prod|production'; then
  echo "BLOCKED: Production access attempt: $COMMAND"
  exit 1
fi

# Block secret exfiltration
if echo "$COMMAND" | grep -qE 'curl.*env|wget.*\.env|cat.*credentials'; then
  echo "BLOCKED: Potential secret exfiltration: $COMMAND"
  exit 1
fi

exit 0
```

### Review Generated Code for Security Vulnerabilities

Claude Code generates code quickly, but speed can come at the cost of security. Always check for common vulnerability patterns.

**SQL Injection:**
```typescript
// VULNERABLE (Claude might generate this for speed)
const query = `SELECT * FROM users WHERE id = ${userId}`;

// SAFE (parameterized query)
const query = 'SELECT * FROM users WHERE id = $1';
const result = await db.query(query, [userId]);
```

**XSS:**
```typescript
// VULNERABLE
element.innerHTML = userInput;

// SAFE
element.textContent = userInput;
```

**Path Traversal:**
```typescript
// VULNERABLE
const filePath = path.join('/uploads', req.params.filename);

// SAFE
const filePath = path.join('/uploads', path.basename(req.params.filename));
```

### Keep Claude Code Updated for Security Patches

```bash
# Check current version
$ claude --version

# Update to the latest version
$ npm update -g @anthropic-ai/claude-code

# Or reinstall to guarantee the latest
$ npm install -g @anthropic-ai/claude-code@latest
```

**Set a reminder to update monthly.** Security patches address vulnerabilities in Claude Code itself, in its dependencies, and improvements to its safety features.

---

## 4. Team Workflow Best Practices

When multiple people on a team use Claude Code, consistency becomes critical. Without standardization, everyone's AI-assisted code looks different.

### Standardize CLAUDE.md Across the Team

Create a shared CLAUDE.md that captures team conventions and commit it to every repository.

```markdown
# CLAUDE.md — Team Engineering Standards

## Project Overview
[Project name] is a [type of application]. It is built with [tech stack].

## Architecture
- Monorepo managed by [tool]
- API: [framework] at /api
- Frontend: [framework] at /web
- Database: [type] with [ORM]

## Code Conventions
- Language: TypeScript (strict mode)
- Formatting: Prettier with project config
- Linting: ESLint with project config
- Testing: Vitest for unit, Playwright for E2E
- Style: [CSS approach]

## File Naming
- Components: PascalCase (UserProfile.tsx)
- Utilities: camelCase (formatDate.ts)
- Tests: [name].test.ts alongside source files
- Types: [name].types.ts alongside source files

## Git Workflow
- Branch naming: feature/TICKET-123-short-description
- Commit format: conventional commits (feat, fix, refactor, etc.)
- PR process: CI must pass, 1 approval required
- Always rebase, never merge commits

## Common Commands
- `npm run dev` — Start development server
- `npm test` — Run test suite
- `npm run lint` — Run linter
- `npm run build` — Production build
- `npm run db:migrate` — Run database migrations
```

### Share Custom Skills via Version Control

Store team-specific slash commands in the repository so every team member has access.

```
.claude/
  commands/
    review-pr.md        # Standard PR review process
    create-endpoint.md  # New API endpoint scaffolding
    write-tests.md      # Test generation with team conventions
    create-migration.md # Database migration creation
    deploy-check.md     # Pre-deployment checklist
```

**Example team skill:**

```markdown
<!-- .claude/commands/review-pr.md -->
# Team PR Review

Review the current changes (git diff against main) for:

## Code Quality
- [ ] Follows patterns in CLAUDE.md
- [ ] No `any` types in TypeScript
- [ ] Functions under 50 lines
- [ ] Descriptive variable names

## Testing
- [ ] New code has corresponding tests
- [ ] Edge cases are covered
- [ ] Existing tests still pass

## Security
- [ ] No hardcoded secrets
- [ ] Input validation present
- [ ] SQL queries are parameterized

## Performance
- [ ] No N+1 queries
- [ ] Large collections are paginated
- [ ] Expensive operations are cached

Provide the review as a markdown checklist with PASS/FAIL for each item.
```

### Create Team-Specific Review Skills

Different teams have different review priorities. Create skills that encode your team's specific concerns.

```markdown
<!-- .claude/commands/review-frontend.md -->
# Frontend Review

Review the frontend changes for:
- Accessibility (ARIA labels, keyboard navigation, screen reader support)
- Responsive design (mobile, tablet, desktop breakpoints)
- Performance (bundle size impact, lazy loading, image optimization)
- Internationalization (all user-facing strings use i18n)
- Component reusability (not duplicating existing components)
```

```markdown
<!-- .claude/commands/review-backend.md -->
# Backend Review

Review the backend changes for:
- API design (RESTful conventions, proper HTTP status codes)
- Database impact (migration reversibility, index coverage, query performance)
- Error handling (proper error types, no swallowed errors, user-friendly messages)
- Logging (structured logs, correlation IDs, appropriate log levels)
- Rate limiting and throttling for new endpoints
```

### Document AI-Assisted Workflow in Team Wiki

Create a team reference document that covers how your team uses Claude Code.

```markdown
# Team AI-Assisted Development Guide

## When to Use Claude Code
- Scaffolding new features (creating files, boilerplate, tests)
- Refactoring (renaming, restructuring, pattern migration)
- Bug fixing (when you have a clear reproduction)
- Test writing (generating comprehensive test suites)
- Documentation (generating API docs, READMEs, comments)

## When NOT to Use Claude Code
- Security-critical code (crypto, auth logic) — write manually and have it reviewed
- Performance-critical hot paths — benchmark manually
- Business logic that requires domain expertise — pair with domain expert

## Code Review of AI-Generated Code
All AI-generated code must go through the same review process as human-written code.
Reviewers should pay extra attention to:
- Edge cases that AI may not have considered
- Security implications
- Performance under load
- Alignment with domain requirements
```

### Code Review Process for AI-Generated Code

AI-generated code requires the same rigor as human-written code, with some additional considerations.

```markdown
## AI-Generated Code Review Checklist

### Standard Review
- [ ] Code is correct and handles edge cases
- [ ] Tests are comprehensive and meaningful
- [ ] Error handling is robust
- [ ] Code style matches project conventions

### AI-Specific Review
- [ ] No hallucinated API calls (does the called API actually exist?)
- [ ] No invented library features (does that method actually work that way?)
- [ ] Dependencies are real and appropriate (not a made-up package name)
- [ ] Business logic matches actual requirements (not AI's interpretation)
- [ ] No overly clever or unnecessarily complex patterns
- [ ] Comments are accurate (AI sometimes writes misleading comments)
```

### Training Team Members on Effective Prompting

Not everyone on the team will be an expert prompt engineer. Create a quick-start guide.

```markdown
## Prompting Quick-Start for New Team Members

### The SCOPE Framework
- **S**pecific: Name exact files, functions, and line numbers
- **C**onstrained: State what should NOT change
- **O**utcome-defined: Describe the expected result
- **P**atterned: Reference existing code as a template
- **E**xecutable: Include verification steps (run tests, build, etc.)

### Example
BAD:  "fix the login"
GOOD: "in src/auth/login.ts, fix the handleLogin function (line 45-78)
       so it properly validates the email format before making the API call.
       Do not change the LoginForm component. Follow the validation pattern
       in src/auth/register.ts. Run the auth tests after fixing."
```

### Establishing AI Coding Guidelines

Set clear policies for AI-assisted development.

```markdown
## Team AI Coding Policy

1. **Attribution**: AI-generated code does not need special attribution
   in commits, but mention in PR descriptions if significant portions
   were AI-generated.

2. **Responsibility**: The developer who prompted the AI code is
   responsible for its correctness, just as if they wrote it manually.

3. **Review**: AI-generated code is subject to the same review standards
   as human-written code. No shortcuts.

4. **Testing**: AI-generated code must have tests. "It was AI-generated"
   is not a reason to skip testing.

5. **Secrets**: Never paste production secrets, customer data, or PII
   into Claude Code prompts.

6. **Licensing**: Be aware that AI-generated code should be reviewed
   for potential licensing concerns in regulated industries.
```

---

## 5. Performance Optimization

Getting the best performance out of Claude Code means managing context efficiently, structuring sessions well, and knowing how to get fast results.

### Keep CLAUDE.md Concise (Under 500 Lines)

Your CLAUDE.md is loaded at the start of every session and on many context refreshes. A bloated CLAUDE.md wastes tokens on every single interaction.

```markdown
<!-- BAD: 2000-line CLAUDE.md with everything including the kitchen sink -->
# Every Design Pattern We've Ever Used
# Full API Documentation
# Complete Changelog
# Copy of the Style Guide
# ...

<!-- GOOD: Focused, under 500 lines -->
# Project: MyApp
## Stack: Node.js, TypeScript, PostgreSQL, React
## Key Commands: npm test, npm run build, npm run lint
## Architecture: [brief description]
## Conventions: [essential rules only]
## DO NOT: [critical anti-patterns]
```

**What to include:** Project overview, tech stack, key commands, coding conventions, critical DO-NOT rules, file structure overview.

**What to put elsewhere:** Detailed API docs (use separate docs/), full changelogs (use git log), style guide details (use .eslintrc), architecture deep-dives (use docs/architecture.md).

### Use /compact Proactively, Not Reactively

Do not wait until Claude Code is struggling with context overflow. Compact early and often.

```
Session Start     After Exploration     Before Complex Task
┌──────────┐     ┌──────────────┐      ┌───────────────────┐
│ Context:  │     │ Context:     │      │ After /compact:    │
│   10%     │ --> │   55%        │ ---> │   20%              │
│           │     │ (getting     │      │ (ready for         │
│           │     │  crowded)    │      │  big task)         │
└──────────┘     └──────────────┘      └───────────────────┘
```

**Proactive compaction schedule:**
- After exploring the codebase (before making changes)
- After debugging (before implementing the fix)
- After every 10-15 back-and-forth exchanges
- Before any task that involves more than 5 files

### Break Large Tasks into Smaller, Focused Sessions

A single massive prompt is almost always worse than a series of focused prompts.

```bash
# BAD: One enormous task
> refactor the entire backend to use a new ORM, update all tests,
  migrate the database, update the API documentation, and deploy

# GOOD: Sequential focused sessions
# Session 1: Planning
> analyze the current ORM usage and create a migration plan
  for switching to Drizzle ORM. List all files that need changes.

# Session 2: Core migration
> migrate src/models/ and src/repositories/ from Sequelize to Drizzle.
  Follow the plan we created. Do not change tests yet.

# Session 3: Test updates
> update the tests in tests/ to work with the new Drizzle models.
  Run the full test suite after updating.

# Session 4: Documentation
> update the API documentation in docs/ to reflect the new
  data access patterns.
```

**Why smaller sessions work better:**
- Each session has full context for its specific task
- Easier to review and verify changes incrementally
- If something goes wrong, the blast radius is small
- Can use different models for different phases (Sonnet for boilerplate, Opus for architecture)

### Use Appropriate Sub-Agent Types for Tasks

Different tasks benefit from different levels of reasoning.

```bash
# For tasks that require exploration: let sub-agents search broadly
> use sub-agents to explore the codebase and map out all the places
  where user authentication is checked

# For tasks that require precision: give sub-agents specific instructions
> use a sub-agent to focus exclusively on src/middleware/auth.ts
  and verify that every authentication check follows the pattern
  in our security guidelines
```

### Avoid Loading Unnecessary Context

Every file loaded into context costs tokens. Be surgical about what you ask Claude Code to read.

```bash
# BAD: Loading everything (expensive and slow)
> read every file in src/ and then fix the bug in auth

# GOOD: Loading only what's needed (fast and cheap)
> read src/auth/login.ts and src/middleware/auth.ts.
  Fix the bug where unauthenticated requests bypass the
  middleware check on the /api/admin routes.
```

### Use Specific File References Instead of "Search the Codebase"

When you know where things are, tell Claude Code directly. Searching is expensive.

```bash
# Expensive: search and discover
> find where we define the database connection and update the pool size

# Cheap: direct reference
> in src/config/database.ts, update the connection pool size from 10 to 25
```

**When to let Claude Code search:**
- When you genuinely do not know where something is
- When you need to find all instances of a pattern
- When exploring an unfamiliar codebase
- When checking for consistency across the project

---

## 6. Common Pitfalls and How to Avoid Them

Every Claude Code user hits these at some point. Learn from others' mistakes.

| Pitfall | Why It Happens | Solution |
|---------|---------------|----------|
| **Vague prompts** | Assuming Claude Code reads your mind | Be specific about files, functions, and expected behavior |
| **Context overflow** | Long sessions accumulate too much context | Use `/compact` regularly, break into smaller tasks |
| **Over-trusting output** | Claude Code is confident even when wrong | Always review generated code, run tests |
| **Ignoring test failures** | Rushing to move on | Fix tests before moving on, they catch real bugs |
| **Not using CLAUDE.md** | Seems optional, feels like extra work | Create and maintain it, pays dividends immediately |
| **One massive prompt** | Trying to do everything at once | Break into iterative steps |
| **Not reading errors** | Paraphrasing or summarizing error messages | Paste exact error messages, or pipe them (Hack #8) |
| **Fighting the AI** | Trying the same approach repeatedly | If stuck, try a different approach or `/clear` and start fresh |

### Detailed Pitfall Analysis

#### Pitfall: Vague Prompts

```bash
# The pit
> "fix the bug"
# Claude: "What bug? Where? What is the expected behavior?"
# (2 more exchanges wasted on clarification = tokens burned)

# The way out
> "fix the null pointer exception in src/services/user.service.ts:67
   where getUserById returns undefined when the database connection
   times out. It should throw a ServiceUnavailableError instead."
```

#### Pitfall: Context Overflow

```
Symptoms:
- Claude Code starts "forgetting" earlier instructions
- Responses become less relevant
- Claude Code repeats work it already did
- The /cost command shows very high token usage

Prevention:
1. Check /cost every 15-20 minutes
2. /compact after exploratory work
3. /clear between unrelated tasks
4. Break complex tasks into separate sessions
```

#### Pitfall: Over-Trusting Output

Claude Code is a powerful assistant, but it can and does make mistakes.

```bash
# Common mistakes to watch for:
# 1. Inventing APIs that do not exist
> "use the stream.pipeline.async method"  # This does not exist

# 2. Using wrong method signatures
> "fs.readFile(path, 'utf-8', callback)"  # Mixing callback and promise APIs

# 3. Security shortcuts
> "just disable CORS for now"  # "For now" becomes forever

# 4. Overconfident assertions
> "this is thread-safe because JavaScript is single-threaded"
  # Worker threads, SharedArrayBuffer, etc. exist

# Always verify:
# - Run the tests
# - Check that imported functions actually exist
# - Verify API signatures against documentation
# - Review security-related changes with extra scrutiny
```

#### Pitfall: Fighting the AI

When Claude Code is stuck in a loop or keeps producing the wrong approach, do not keep rephrasing the same request. Change your strategy.

```bash
# The loop (3+ attempts at the same approach)
> fix the TypeScript error
> I said fix the TypeScript error, it's still broken
> why is there still a TypeScript error??

# The escape
> /clear

# Fresh start with a different approach
> I have a TypeScript error in src/types/api.ts:34. The error is:
  "Type 'string' is not assignable to type 'UserRole'."
  The UserRole type is defined in src/types/user.ts:12.
  I think the issue is that the API response returns a string
  but the type expects the union type. Show me 2-3 different
  approaches to fix this and explain the trade-offs.
```

---

## 7. Advanced Configuration

### Model Configuration

Control which model Claude Code uses for different types of tasks.

```bash
# Use Sonnet for quick, routine tasks
$ claude --model sonnet "fix this typo in README.md"

# Use Opus for complex architecture decisions
$ claude --model opus "design the authentication system for
  a multi-tenant SaaS application with row-level security"

# Set a default model for interactive sessions
$ claude config set model sonnet

# Override the default for a specific session
$ claude --model opus
```

**Model selection guide:**

| Task Type | Recommended Model | Why |
|-----------|-------------------|-----|
| Typo fixes | Sonnet | Fast, cheap, simple task |
| Adding imports | Sonnet | Mechanical, low reasoning |
| Writing boilerplate | Sonnet | Pattern repetition |
| Writing tests | Sonnet | Following existing patterns |
| Complex debugging | Opus | Requires deep reasoning |
| Architecture design | Opus | Multi-factor trade-offs |
| Security review | Opus | Nuanced analysis required |
| Performance optimization | Opus | Complex system understanding |
| Multi-file refactoring | Opus | Needs to hold complex state |

### Environment Variables

Configure Claude Code's behavior through environment variables.

```bash
# Core settings
export ANTHROPIC_API_KEY=sk-ant-...         # Your API key
export CLAUDE_CODE_MODEL=sonnet              # Default model
export CLAUDE_CODE_MAX_TURNS=50              # Maximum agent turns per session

# Proxy settings (for corporate environments)
export HTTP_PROXY=http://proxy.corp.com:8080
export HTTPS_PROXY=http://proxy.corp.com:8080
export NO_PROXY=localhost,127.0.0.1,.corp.com

# Add to your shell profile (~/.bashrc, ~/.zshrc) for persistence
echo 'export CLAUDE_CODE_MODEL=sonnet' >> ~/.bashrc
```

**Corporate environment setup:**

```bash
# Behind a corporate proxy with SSL inspection
export HTTP_PROXY=http://proxy.corp.com:8080
export HTTPS_PROXY=http://proxy.corp.com:8080
export NODE_EXTRA_CA_CERTS=/path/to/corporate-ca.crt

# If your company uses a custom API endpoint
export ANTHROPIC_BASE_URL=https://ai-proxy.corp.com/v1
```

### Permission Presets

Create permission configurations that match your security requirements.

**Development preset (permissive):**

```json
{
  "permissions": {
    "allow": [
      "Read",
      "Glob",
      "Grep",
      "Bash(npm *)",
      "Bash(npx *)",
      "Bash(node *)",
      "Bash(git *)",
      "Bash(docker compose *)",
      "Bash(make *)"
    ],
    "deny": [
      "Bash(rm -rf /)",
      "Bash(sudo *)",
      "Bash(chmod 777 *)"
    ]
  }
}
```

**Strict preset (restrictive):**

```json
{
  "permissions": {
    "allow": [
      "Read",
      "Glob",
      "Grep",
      "Bash(npm test)",
      "Bash(npm run lint)",
      "Bash(npm run build)",
      "Bash(git status)",
      "Bash(git diff)",
      "Bash(git log)"
    ],
    "deny": [
      "Bash(rm -rf *)",
      "Bash(curl *)",
      "Bash(wget *)",
      "Bash(chmod *)",
      "Bash(sudo *)",
      "Bash(ssh *)",
      "Bash(scp *)",
      "Bash(docker *)",
      "Bash(kubectl *)",
      "Bash(npm publish)",
      "Bash(npm install *)",
      "Bash(git push *)",
      "Bash(git commit *)"
    ]
  }
}
```

**CI/CD preset (automation-focused):**

```json
{
  "permissions": {
    "allow": [
      "Read",
      "Glob",
      "Grep",
      "Bash(npm test)",
      "Bash(npm run *)",
      "Bash(git diff *)",
      "Bash(git log *)"
    ],
    "deny": [
      "Bash(git push *)",
      "Bash(git commit *)",
      "Bash(rm *)",
      "Bash(sudo *)",
      "Bash(curl *)",
      "Bash(wget *)"
    ]
  }
}
```

---

## 8. The Future of Agentic Coding

### Where Claude Code is Heading

Agentic coding is in its early innings. The capabilities you have learned in this course will evolve rapidly:

**Near-term (next 6-12 months):**
- Larger context windows enabling whole-codebase reasoning
- Faster execution speeds for interactive use
- Better multi-file refactoring with stronger consistency guarantees
- Deeper IDE integrations while maintaining CLI-first philosophy
- Improved tool use accuracy and fewer hallucinated API calls

**Medium-term (1-2 years):**
- Autonomous long-running tasks (hours, not minutes)
- Self-healing codebases that detect and fix regressions automatically
- Natural language specification to working code (not just prototypes)
- Cross-repository awareness and refactoring
- AI-native testing: generating tests that actually find bugs

### Multi-Agent Collaboration Patterns

The future of development involves multiple AI agents working together, each specialized for different aspects of the engineering workflow.

```
┌──────────────────────────────────────────────────────┐
│                  Orchestrator Agent                    │
│           (Understands the full task)                  │
├──────────┬──────────┬───────────┬───────────────────┤
│  Coder   │  Tester  │ Reviewer  │    Deployer        │
│  Agent   │  Agent   │  Agent    │    Agent           │
│          │          │           │                     │
│ Writes   │ Writes   │ Reviews   │ Manages             │
│ features │ tests    │ code for  │ deployment          │
│ and      │ and      │ quality,  │ pipelines,          │
│ fixes    │ runs     │ security, │ rollbacks,          │
│ bugs     │ suites   │ and perf  │ and monitoring      │
└──────────┴──────────┴───────────┴───────────────────┘
```

Today, you can approximate this with sub-agents. In the future, dedicated agent types will handle each role with specialized training and tooling.

### AI-Native Development Workflows

The traditional workflow — write code, test, review, deploy — is being augmented at every step:

```
Traditional:     Plan → Write → Test → Review → Deploy
                  ↓      ↓       ↓       ↓        ↓
AI-Augmented:    AI      AI      AI      AI       AI
                 helps   writes  writes  reviews  monitors
                 plan    code    tests   changes  deploys
```

**AI-native patterns emerging today:**
- **Spec-driven development:** Write a natural language spec, AI generates the implementation
- **Test-first AI:** AI writes tests from requirements, then implements code to pass them
- **Continuous AI review:** Every commit gets an automated AI review before human review
- **AI-assisted debugging:** Production errors are automatically analyzed and fix PRs are proposed

### The Role of Human Developers

AI does not replace developers. It changes what developers spend their time on.

**What shifts to AI:**
- Boilerplate and scaffolding
- Pattern repetition across files
- Test writing for established patterns
- Documentation generation
- Routine bug fixes with clear reproduction steps

**What stays with humans:**
- Architecture and system design decisions
- Product requirements and user empathy
- Ambiguous problem definition
- Ethical considerations and trade-offs
- Code review judgment (is this the *right* approach, not just a *working* approach?)
- Debugging novel issues that require domain knowledge

**The 10x developer in 2026:**
A developer who can clearly articulate intent, break down complex problems, review AI-generated code critically, and orchestrate multiple AI agents to produce high-quality software. The skill is not typing speed — it is thinking speed and communication clarity.

### Staying Current: Community Resources

The agentic coding space moves fast. Stay connected to learn new techniques.

- Follow the creators and newsletters listed in the Community Resources section below
- Watch for Claude Code release notes and changelog updates
- Experiment with new features as they launch
- Share your own discoveries with the community

---

## 9. Community Resources

The Claude Code community is vibrant and growing. These resources will help you continue learning beyond this course.

### Newsletters

| Newsletter | Focus | Link |
|------------|-------|------|
| **THE CODE** | Daily pro-hacks for Claude Code (160K+ engineers) | [Subscribe](https://lnkd.in/dcibJhzQ) |
| **JP's Newsletter** | Advanced tips and workflow patterns | [Subscribe](https://lnkd.in/d48UYbzZ) |
| **Joe Njenga's Newsletter** | AI-assisted development strategies | [Subscribe](https://lnkd.in/diYv-GuA) |

### YouTube Channels and Tutorials

| Video | Topic |
|-------|-------|
| [Claude Code Setup and Installation](https://lnkd.in/dhK5tKNy) | Getting started from zero |
| [Claude Code is crazy good in 2026](https://lnkd.in/daXHQrWj) | Overview of latest features |
| [My Claude Code Workflow for 2026](https://lnkd.in/dVPdn3G6) | Real developer daily workflow |
| [Claude Code Skills: Automate Everything](https://lnkd.in/d7ah3v6C) | Skills deep-dive |
| [Build with Multiple AI Agents](https://lnkd.in/d-ez3kAH) | Multi-agent patterns |

### GitHub Repositories

| Repository | Description |
|------------|-------------|
| [claude-code-cheat-sheet](https://lnkd.in/dhW5b8eB) | Quick reference for all commands and flags |
| [claude-code-template](https://lnkd.in/dgmqrp5y) | Starter templates for new projects |
| [awesome-claude-skills](https://lnkd.in/dxUMKSPR) | Community-curated skill collection |
| [awesome-claude-code-subagents](https://lnkd.in/dwabN-VX) | Sub-agent patterns and examples |
| [awesome-mcp-servers](https://lnkd.in/dfqS3ZRp) | MCP server directory |
| [claude-code-workflows](https://lnkd.in/dS7QFU4V) | Workflow templates and automation |
| [vibe-coding-playbook](https://lnkd.in/d3xqXDZr) | Playbook for AI-assisted development |

### Creators to Follow

| Creator | Platform | Focus |
|---------|----------|-------|
| [Ray Amjad](https://lnkd.in/dGpuZEBD) | LinkedIn | Claude Code workflows, productivity |
| [Joe Njenga](https://lnkd.in/dWjU-rw8) | LinkedIn/YouTube | AI development tutorials |
| [Daniel Avila](https://lnkd.in/dErqFxDx) | LinkedIn | Engineering with AI agents |
| [Alex Finn](https://lnkd.in/dhnN8arU) | LinkedIn | Advanced AI-assisted development |
| [Thariq](https://x.com/trq212) | X (Twitter) | Claude Code tips and discoveries |
| [Boris Cherny](https://x.com/bcherny) | X (Twitter) | AI engineering best practices |

### Courses

| Course | Description |
|--------|-------------|
| [Claude Code: A Highly Agentic Coding Assistant](https://lnkd.in/dF6XyF4w) | Comprehensive walkthrough |
| [Claude Code in Action](https://lnkd.in/dCgmg2va) | Hands-on project-based learning |
| [Claude Code for Everyone](https://lnkd.in/dXQ5U9d8) | Beginner-friendly introduction |
| [Claude Code: Software Engineering with AI Agents](https://lnkd.in/dj5KPMUd) | Software engineering focus |

---

## 10. Course Conclusion

Congratulations! You have completed **The Complete Claude Code Course** — all 10 modules, from your first `claude` command to pro-level hacks and team workflows.

### Summary of Everything Learned

Here is what you covered across all 10 modules:

| Module | What You Learned |
|--------|------------------|
| [Module 1: Introduction](../module-01-introduction/README.md) | What Claude Code is, the agentic coding paradigm, how it differs from Copilot and ChatGPT |
| [Module 2: Installation & Setup](../module-02-installation-setup/README.md) | Installing Claude Code, API key configuration, terminal setup, first session |
| [Module 3: Core Commands](../module-03-core-commands/README.md) | Interactive mode, headless mode, slash commands, CLI flags, context management |
| [Module 4: Advanced Prompting](../module-04-advanced-prompting/README.md) | Prompt engineering for agentic coding, structured prompts, iterative refinement |
| [Module 5: Sub-Agents](../module-05-sub-agents/README.md) | Multi-agent workflows, parallel exploration, agent orchestration patterns |
| [Module 6: MCP Servers](../module-06-mcp-servers/README.md) | Model Context Protocol, connecting databases, APIs, and external tools |
| [Module 7: Skills & Automation](../module-07-skills-automation/README.md) | Custom slash commands, reusable skills, automation scripts, CI/CD integration |
| [Module 8: Hooks & Workflows](../module-08-hooks-workflows/README.md) | Lifecycle hooks, auto-formatting, quality gates, custom workflow automation |
| [Module 9: Real-World Projects](../module-09-real-world-projects/README.md) | Building complete applications, debugging complex systems, production workflows |
| [Module 10: Best Practices](../module-10-best-practices/README.md) | Pro hacks, cost optimization, security, team workflows, performance tuning |

### Your Claude Code Mastery Checklist

Use this checklist to verify your competency. You should be able to do all of these confidently:

**Fundamentals:**
- [ ] Start an interactive Claude Code session and have a productive conversation
- [ ] Use headless mode (`-p`) for scripting and automation
- [ ] Use `--continue` to resume previous sessions
- [ ] Use `/compact`, `/clear`, and `/cost` to manage sessions
- [ ] Create and maintain a CLAUDE.md file for your projects

**Intermediate:**
- [ ] Write precise, constrained prompts that produce correct code on the first try
- [ ] Pipe error output directly into Claude Code for automated fixing
- [ ] Use multiple models strategically (Sonnet vs. Opus) based on task complexity
- [ ] Chain Claude Code commands in shell scripts
- [ ] Reference existing code patterns in your prompts

**Advanced:**
- [ ] Create custom slash commands (skills) for your project
- [ ] Set up and use MCP servers for database and API access
- [ ] Configure hooks for automated formatting, linting, and testing
- [ ] Use sub-agents for parallel exploration and complex investigations
- [ ] Build automated CI/CD workflows with Claude Code in headless mode

**Expert:**
- [ ] Manage costs across team usage
- [ ] Establish team-wide Claude Code conventions and CLAUDE.md standards
- [ ] Implement security best practices (permissions, hooks, credential management)
- [ ] Build a personal skills library that works across all your projects
- [ ] Train other developers on effective Claude Code usage

### Next Steps for Continued Learning

1. **Practice daily.** The best way to improve is to use Claude Code on your real projects, every day. Start with small tasks and gradually increase complexity.

2. **Build your CLAUDE.md.** Start with the templates in this course and refine based on your experience. A good CLAUDE.md is a living document.

3. **Create skills.** Every time you repeat a workflow more than twice, turn it into a skill. Your personal skills library is your productivity multiplier.

4. **Join the community.** Subscribe to the newsletters, follow the creators, and engage with the repos listed in the Community Resources section.

5. **Stay current.** Claude Code is evolving rapidly. New features, models, and capabilities launch regularly. Keep your installation updated and experiment with new features.

6. **Teach others.** The best way to deepen your understanding is to teach it. Share your workflows, write about your experiences, and help others on your team adopt Claude Code.

### Contributing to the Community

The Claude Code ecosystem grows through community contributions:

- **Share your skills:** Publish useful slash commands to GitHub for others to use
- **Report issues:** Help improve Claude Code by reporting bugs and edge cases
- **Write tutorials:** Share your unique workflows and discoveries
- **Create MCP servers:** Build and publish MCP servers for tools your community uses
- **Answer questions:** Help newcomers in community forums and discussions

---

## 11. Final Assessment

Test your mastery with these 10 challenge exercises. Each one draws on concepts from multiple modules. Try to complete them all without referring back to the course material.

### Challenge 1: The Perfect CLAUDE.md

Create a CLAUDE.md for a Node.js/TypeScript REST API project that includes: project overview, tech stack, coding conventions, error handling patterns, git commit format, DO NOT rules, and at least two code snippets showing common patterns. The file should be under 200 lines but comprehensive enough that Claude Code can generate consistent, project-appropriate code.

### Challenge 2: The Debugging Pipeline

Write a bash one-liner that: runs your test suite, captures the output, pipes any failures into Claude Code in headless mode, and then re-runs the tests to verify the fix. The pipeline should exit with code 0 only if all tests pass at the end.

```bash
# Your solution should look something like:
# npm test 2>&1 | claude -p "..." && npm test
```

### Challenge 3: The Custom Review Skill

Create a slash command (`.claude/commands/full-review.md`) that performs a comprehensive code review covering: correctness, security, performance, accessibility, test coverage, and documentation. The skill should produce a structured report with severity levels and actionable recommendations.

### Challenge 4: The Cost-Optimized Session

Demonstrate a workflow for a complex task (e.g., adding a new feature with database migration, API endpoint, service layer, and tests) that uses model switching, context compaction, and session management to minimize token usage. Document each step and explain why you chose Sonnet or Opus for each phase.

### Challenge 5: The Security Audit

Configure a complete security setup for a Claude Code project: permission settings that follow the principle of least privilege, a hook that blocks dangerous commands, a CLAUDE.md section on security practices, and a security-audit skill. Explain your reasoning for each deny rule.

### Challenge 6: The Team Onboarding Kit

Create a complete "Claude Code Onboarding Kit" for a team of 5 developers adopting Claude Code for the first time. Include: a standardized CLAUDE.md, three team-specific skills, a quick-start prompting guide, and an AI coding policy document.

### Challenge 7: The Multi-Agent Investigation

Design a prompt that uses sub-agents to investigate a performance degradation across four layers of an application: database queries, service layer logic, API middleware, and frontend rendering. Each sub-agent should investigate its layer independently and report back, and you should synthesize the findings into a single action plan.

### Challenge 8: The MCP Server Setup

Set up MCP servers for a project that needs: PostgreSQL database access (read-only), GitHub API access, and a filesystem server scoped to the project's documentation directory. Write the configuration, explain the security implications, and create a skill that uses all three servers to generate a project status report.

### Challenge 9: The CI/CD Integration

Write a GitHub Actions workflow that uses Claude Code to: review PRs for security issues, auto-generate test coverage reports, and block merges that introduce new linting violations. The workflow should use headless mode with appropriate permission restrictions.

### Challenge 10: The Full Workflow

Starting from an empty directory, use Claude Code to: initialize a new project, create CLAUDE.md, set up custom skills, configure hooks for auto-formatting, add an MCP server for the database, build a complete CRUD API with tests, and create a pull request — all while keeping costs under control and following security best practices. Document your entire workflow step by step.

---

## 12. Module Index

Navigate to any module in the course:

| Module | Topic | Link |
|--------|-------|------|
| 01 | Introduction to Claude Code | [Module 1](../module-01-introduction/README.md) |
| 02 | Installation & Setup | [Module 2](../module-02-installation-setup/README.md) |
| 03 | Core Commands & Workflows | [Module 3](../module-03-core-commands/README.md) |
| 04 | Advanced Prompting & Agentic Coding | [Module 4](../module-04-advanced-prompting/README.md) |
| 05 | Sub-Agents & Multi-Agent Workflows | [Module 5](../module-05-sub-agents/README.md) |
| 06 | MCP Servers & Tools Integration | [Module 6](../module-06-mcp-servers/README.md) |
| 07 | Skills & Automation | [Module 7](../module-07-skills-automation/README.md) |
| 08 | Hooks & Custom Workflows | [Module 8](../module-08-hooks-workflows/README.md) |
| 09 | Real-World Projects & Case Studies | [Module 9](../module-09-real-world-projects/README.md) |
| 10 | Best Practices & Pro Hacks | [Module 10](../module-10-best-practices/README.md) |

**Complete Book:** [The Complete Claude Code Book](../../book/BOOK.md)

---

**[<<< Module 9: Real-World Projects](../module-09-real-world-projects/README.md)** | **[Back to Course Home](../../README.md)**

---

<sub>**The Complete Claude Code Course** | Module 10 of 10 | Best Practices & Pro Hacks</sub>
