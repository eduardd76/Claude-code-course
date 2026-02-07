# Module 4: Advanced Prompting & Agentic Coding

> **Master the art of communicating with Claude Code to get exceptional results every time.**

| Previous Module | Course Home | Next Module |
|:---|:---:|---:|
| [Module 3: Core Commands & Workflows](../module-03-core-commands/README.md) | [Course Home](../../README.md) | [Module 5: Sub-agents & Multi-Agent Workflows](../module-05-sub-agents/README.md) |

---

## Learning Objectives

By the end of this module, you will be able to:

- **Master prompting strategies** that produce consistent, high-quality results from Claude Code
- **Understand the agentic loop** and how Claude Code plans, executes, verifies, and iterates on tasks
- **Craft effective instructions** for complex, multi-step coding tasks
- **Use context strategically** to maximize the quality and relevance of Claude Code's output
- **Debug and review code** efficiently using targeted prompting techniques
- **Manage your context window** to maintain productive long-running sessions
- **Leverage CLAUDE.md** as a persistent system prompt for project-level intelligence

---

## Table of Contents

1. [The Art of Prompting Claude Code](#1-the-art-of-prompting-claude-code)
2. [Prompting Patterns That Work](#2-prompting-patterns-that-work)
3. [Guiding the Agentic Loop](#3-guiding-the-agentic-loop)
4. [Multi-Step Task Orchestration](#4-multi-step-task-orchestration)
5. [Context Window Management](#5-context-window-management)
6. [The CLAUDE.md Prompting Strategy](#6-the-claudemd-prompting-strategy)
7. [Debugging with Claude Code](#7-debugging-with-claude-code)
8. [Code Review with Claude Code](#8-code-review-with-claude-code)
9. [Practical Exercises](#9-practical-exercises)
10. [Key Takeaways](#10-key-takeaways)

---

## 1. The Art of Prompting Claude Code

### Claude Code Is Not a Chatbot -- It Is an Agent

This is the single most important mental shift you need to make. When you use ChatGPT or a conversational AI, you are having a dialogue. When you use Claude Code, you are **delegating work to an autonomous agent** that can read files, write code, run commands, and verify its own output.

This distinction changes everything about how you should write prompts:

| Chatbot Prompting | Agent Prompting (Claude Code) |
|---|---|
| "Can you help me with a login bug?" | "The login form throws a 401 error when users with special characters in their password try to authenticate. Debug and fix it." |
| "I'd like to add search to my app" | "Add a search bar to the UserDashboard component that filters the user list by name and email using the existing Material UI TextField component." |
| "How would I refactor this?" | "Refactor src/utils/helpers.ts to split it into separate modules by concern: stringUtils.ts, dateUtils.ts, and validationUtils.ts. Update all imports across the project." |

Notice the pattern: **agent prompts are task-oriented, specific, and contain enough context for autonomous execution**.

### The Four Pillars of Effective Claude Code Prompts

#### Pillar 1: Be Specific About What You Want

Vague prompts produce vague results. The more specific you are, the more precisely Claude Code can act.

**Bad prompt:**
```
fix the login bug
```

**Good prompt:**
```
The login form at src/components/LoginForm.tsx throws a 401 error when users
with special characters (like @, #, &) in their password try to authenticate.
The issue is likely in the password encoding before it's sent to the /api/auth
endpoint. Debug and fix it.
```

**Why this works:** Claude Code now knows the exact file, the exact behavior, the likely root cause, and the relevant endpoint. It can start working immediately without wasting cycles exploring the wrong parts of the codebase.

#### Pillar 2: Provide Context

Claude Code can read your files, but it does not automatically know which files are relevant. Help it focus.

**Context you should include:**
- **File paths**: "The component is in `src/components/Dashboard.tsx`"
- **Error messages**: "I get `TypeError: Cannot read property 'map' of undefined` on line 47"
- **Expected behavior**: "The list should show 10 items per page with pagination controls"
- **Technology stack**: "We use Next.js 14 with the App Router and Prisma for database access"
- **Recent changes**: "This broke after I upgraded from React 18 to React 19"

**Example with rich context:**
```
The checkout flow in src/pages/Checkout.tsx is failing. After the user clicks
"Place Order," the createOrder mutation in src/api/orders.ts returns a 500
error. The server logs show: "ERROR: relation 'order_items' does not exist."
I recently ran a Prisma migration but may have missed a step. Check the
migration files in prisma/migrations/ and fix the database schema issue.
```

#### Pillar 3: Use Imperative Language

Claude Code responds best to direct instructions. Use command verbs that clearly state the action.

| Imperative Verb | Use When You Want |
|---|---|
| **Create** | A new file, component, function, or feature from scratch |
| **Fix** | A bug or error in existing code |
| **Refactor** | To restructure code without changing behavior |
| **Add** | New functionality to existing code |
| **Remove** | Code, features, or dependencies |
| **Update** | Existing code to meet new requirements |
| **Test** | To write tests for existing functionality |
| **Optimize** | To improve performance of existing code |
| **Migrate** | To move from one approach or technology to another |
| **Document** | To add comments, docstrings, or documentation |

**Examples:**
```
Create a reusable Pagination component that accepts totalItems, itemsPerPage,
and onPageChange props.

Fix the race condition in the useAuth hook where the token refresh can trigger
multiple simultaneous refresh requests.

Refactor the UserService class to use dependency injection instead of
hard-coded database connections.

Add input validation to all form fields in the RegistrationForm component
using zod schemas.

Remove the deprecated legacy API endpoints in src/routes/v1/ and update
all client code to use the v2 equivalents.
```

#### Pillar 4: Include Constraints

Constraints prevent Claude Code from making unwanted changes. They are just as important as the task itself.

**Types of constraints:**
```
Do NOT modify the public API interface — other services depend on it.

Keep backward compatibility with the existing database schema.

Use only the packages already in package.json — do not add new dependencies.

Follow the existing repository pattern used in src/repositories/UserRepository.ts.

The solution must work with Node.js 18 (no Node 20+ features).

Do not change any test files — only modify the source code.
```

**Combining all four pillars into a single prompt:**
```
Fix the memory leak in the WebSocket connection handler at
src/services/WebSocketService.ts. The connection cleanup function on line 87
is not being called when clients disconnect abruptly. Add proper cleanup
logic and a heartbeat mechanism to detect stale connections. Do NOT change the
message protocol format. Use the existing Logger utility for any new log
statements. Write unit tests in the __tests__ directory following the existing
jest patterns.
```

---

## 2. Prompting Patterns That Work

Over time, the Claude Code community has converged on several proven prompting patterns. These are reusable templates you can adapt for any task.

### Pattern 1: The STAR Pattern (Situation, Task, Action, Result)

The STAR pattern gives Claude Code the full picture: where you are, what needs to happen, how to approach it, and what the outcome should look like.

**Template:**
```
[Situation]: Describe the current state of things.
[Task]: State what needs to be accomplished.
[Action]: Specify how to approach it.
[Result]: Describe what success looks like.
```

**Example 1 -- Adding a Feature:**
```
The user dashboard currently shows a flat list of all users with no way to
search or filter (situation). We need to add a search feature so admins can
quickly find specific users (task). Add a search bar component above the user
table that filters the list by name and email in real-time as the user types,
with debounced input to avoid excessive re-renders (action). The search bar
should match our existing Material UI design system, and the filter should be
case-insensitive and work on partial matches (result expectation).
```

**Example 2 -- Fixing a Bug:**
```
Users are reporting that the app crashes when they upload images larger than
5MB (situation). We need to add proper file size validation and error handling
(task). Add client-side validation in the ImageUploader component to check file
size before upload, and add server-side validation in the upload endpoint as a
safety net (action). Users should see a friendly error message telling them the
maximum file size, and the app should never crash regardless of file size
(result expectation).
```

**Example 3 -- Refactoring:**
```
The authentication module is a single 800-line file that handles login, signup,
password reset, OAuth, and session management (situation). It needs to be
broken into separate, focused modules for maintainability (task). Split
src/auth/auth.ts into auth/login.ts, auth/signup.ts, auth/passwordReset.ts,
auth/oauth.ts, and auth/session.ts, with a central auth/index.ts that
re-exports everything (action). All existing imports throughout the codebase
should continue to work without changes, and all existing tests should pass
(result expectation).
```

### Pattern 2: The Constraint Pattern

Sometimes the most important thing is telling Claude Code what NOT to do. This pattern is essential when working in codebases where you need to be surgical about changes.

**Template:**
```
[Task description].
Do NOT [constraint 1].
Do NOT [constraint 2].
Keep [thing to preserve].
```

**Example 1 -- Safe Refactoring:**
```
Refactor the database query module at src/db/queries.ts to use parameterized
queries instead of string concatenation.

Do NOT change any function signatures — other modules depend on them.
Do NOT modify the database connection pool configuration.
Do NOT change the return types of any functions.
Keep all existing error handling behavior intact.
Keep backward compatibility with the existing test suite.
```

**Example 2 -- Targeted Fix:**
```
Fix the date formatting inconsistency in the ReportGenerator.

Do NOT modify the report template files.
Do NOT change the date format for the API response — only fix the PDF output.
Do NOT update any dependencies.
Keep the existing locale support working.
```

**Example 3 -- Safe Dependency Update:**
```
Update the axios dependency from v0.21 to v1.6.

Do NOT change any API call patterns or interceptors.
Do NOT modify the retry logic in src/api/client.ts.
Keep the existing request/response type definitions.
Fix any breaking changes from the version bump without altering the public API.
```

### Pattern 3: The Example Pattern

When you want Claude Code to follow an existing pattern in your codebase, point it to a concrete example.

**Template:**
```
Create [new thing] following the same pattern as [existing example].
```

**Example 1 -- New API Endpoint:**
```
Create a new API endpoint for products following the same pattern as the users
endpoint. Specifically:
- Controller: src/controllers/UserController.ts -> create ProductController.ts
- Service: src/services/UserService.ts -> create ProductService.ts
- Repository: src/repositories/UserRepository.ts -> create ProductRepository.ts
- Routes: src/routes/userRoutes.ts -> create productRoutes.ts
- Tests: src/tests/users.test.ts -> create products.test.ts

The Product model has: id, name, description, price, category, and createdAt.
Follow the exact same patterns for error handling, validation, and response
formatting.
```

**Example 2 -- New Component:**
```
Create a ProductCard component that follows the exact same structure and
styling patterns as the existing UserCard component at
src/components/UserCard.tsx.

It should accept props for: productName, price, imageUrl, and onAddToCart.
Use the same Card, CardContent, and CardActions Material UI components.
Follow the same responsive grid layout pattern.
```

**Example 3 -- New Test Suite:**
```
Write tests for the OrderService at src/services/OrderService.ts.
Follow the same testing patterns used in src/services/__tests__/UserService.test.ts:
- Same describe/it block structure
- Same mocking approach for the repository layer
- Same assertion style
- Same setup/teardown patterns
Cover all public methods and edge cases.
```

### Pattern 4: The Checklist Pattern

For complex tasks, break them into a numbered list. This helps Claude Code work methodically and helps you verify each step.

**Template:**
```
Implement [feature]. Complete these steps in order:
1) [Step 1]
2) [Step 2]
3) [Step 3]
...
```

**Example 1 -- Authentication System:**
```
Implement user authentication for the Express API. Complete these steps in
order:

1) Install and configure bcrypt for password hashing
2) Add a password field to the User model in prisma/schema.prisma and run the
   migration
3) Create a JWT utility at src/utils/jwt.ts with generateToken() and
   verifyToken() functions using the jsonwebtoken package
4) Create an auth middleware at src/middleware/auth.ts that validates JWT tokens
   on protected routes
5) Create POST /api/auth/register endpoint that hashes passwords and creates
   users
6) Create POST /api/auth/login endpoint that validates credentials and returns
   JWT tokens
7) Create POST /api/auth/refresh endpoint for token refresh
8) Add the auth middleware to all /api/users and /api/orders routes
9) Write unit tests for the JWT utility and auth middleware
10) Write integration tests for all three auth endpoints
```

**Example 2 -- CI/CD Pipeline:**
```
Set up a GitHub Actions CI/CD pipeline. Complete these steps:

1) Create .github/workflows/ci.yml
2) Add a lint job that runs ESLint on push and PR
3) Add a test job that runs Jest with coverage reporting
4) Add a build job that compiles TypeScript and creates the production bundle
5) Add a deploy job that deploys to AWS on merge to main (use OIDC for auth)
6) Configure job dependencies: lint and test run in parallel, build runs after
   both pass, deploy runs after build
7) Add caching for node_modules to speed up runs
8) Add a Slack notification step for failed builds
```

### Pattern 5: The Iterative Pattern

Some features are too complex for a single prompt. The iterative pattern builds features layer by layer, verifying each step before moving on.

**When to use this pattern:**
- The feature has many interconnected parts
- You want to review and guide the implementation at each stage
- You are exploring a design and want to make decisions incrementally
- The task involves unfamiliar territory

**Example -- Building a Data Table Component:**

**Prompt 1 (Foundation):**
```
Create a basic DataTable component at src/components/DataTable.tsx that
accepts an array of objects and renders them in an HTML table. Use TypeScript
generics so the component works with any data shape. Just the basic table
rendering for now — no sorting, filtering, or pagination yet.
```

**Prompt 2 (Sorting):**
```
Add column sorting to the DataTable component. Clicking a column header should
sort by that column. Clicking again should reverse the sort. Show an arrow
indicator for the current sort column and direction. Use useMemo for the
sorted data to avoid unnecessary re-renders.
```

**Prompt 3 (Filtering):**
```
Add a global search filter to the DataTable. Add a text input above the table
that filters rows across all columns. Debounce the input by 300ms. The filter
should be case-insensitive and match partial strings.
```

**Prompt 4 (Pagination):**
```
Add pagination to the DataTable. Show 10 rows per page by default (make it
configurable via props). Add Previous/Next buttons and page number indicators
below the table. The pagination should work with the current filter and sort
state.
```

**Prompt 5 (Polish):**
```
Add loading and empty states to the DataTable. When isLoading is true, show a
skeleton loader matching the table dimensions. When the data array is empty
(or all filtered out), show a friendly "No results found" message. Add proper
aria labels for accessibility. Write comprehensive tests for all DataTable
features.
```

---

## 3. Guiding the Agentic Loop

### Understanding How Claude Code Thinks

Claude Code operates in an **agentic loop**. Unlike a simple code generator that produces output in one shot, Claude Code follows a cycle:

```
  +--------+     +---------+     +--------+     +---------+
  |  PLAN  | --> | EXECUTE | --> | VERIFY | --> | ITERATE |
  +--------+     +---------+     +--------+     +---------+
      ^                                              |
      |                                              |
      +----------------------------------------------+
```

1. **Plan**: Claude Code reads relevant files, understands the codebase structure, and formulates an approach.
2. **Execute**: It writes code, creates files, runs commands, and makes changes.
3. **Verify**: It checks its own work -- reading the files it modified, running tests, looking for errors.
4. **Iterate**: If something is wrong, it goes back to the planning phase and tries a different approach.

This loop is what makes Claude Code powerful, but it also means you need to understand when to let it run and when to intervene.

### When Claude Code Goes Off Track

Sometimes Claude Code will head in the wrong direction. Signs to watch for:

- It starts modifying files you did not want changed
- It installs unnecessary dependencies
- It picks a completely different approach than what you intended
- It gets stuck in a loop, repeatedly trying the same failing approach
- It starts rewriting large portions of working code

**How to intervene:**

**Escape key (or Ctrl+C):** Stops Claude Code mid-action. Use this when you see it heading in the wrong direction. You will not lose any work -- Claude Code will show you what it has done so far.

```
# Claude Code is installing a heavy ORM when you wanted raw SQL...
# Press Escape, then:

Stop. Do NOT use an ORM. Use the pg library directly with raw SQL queries.
Continue from where you left off.
```

### Providing Mid-Task Corrections

You can steer Claude Code during execution without starting over. Mid-task corrections are one of the most powerful features of the agentic loop.

**Example corrections:**

```
Stop -- use PostgreSQL, not MySQL. The connection config is in src/config/db.ts.
```

```
That approach works, but use a Map instead of a plain object for the cache.
We need to handle non-string keys.
```

```
Good progress, but the error messages should be user-friendly. Replace the
technical error strings with the messages from src/constants/errorMessages.ts.
```

```
Pause. Before continuing, run the existing tests with `npm test` to make sure
nothing is broken so far.
```

### Reviewing Proposed Changes Before Accepting

Claude Code will ask for permission before executing potentially destructive commands or making large-scale changes. Use this as a checkpoint:

- **Read the diffs carefully** before accepting file modifications
- **Check which files** are being modified -- make sure they are the right ones
- **Look for unintended changes** like formatting differences, removed comments, or changed imports
- **Ask questions** if you are unsure: "Why are you modifying UserService.ts? That file should not need changes for this task."

### When to Let Claude Code Explore vs. When to Be Prescriptive

**Let Claude Code explore when:**
- You are not sure where the bug is ("find and fix the memory leak")
- You want Claude Code to discover the best approach ("optimize the slowest database queries")
- The task requires reading and understanding a large part of the codebase
- You trust the agent to make good architectural decisions

**Be prescriptive when:**
- You know exactly what needs to change and where
- You are working in a sensitive part of the codebase (auth, payments, data migrations)
- Your team has specific patterns that must be followed
- You need reproducible, predictable changes

### Using Extended Thinking for Complex Reasoning

For tasks that require deep analysis or complex reasoning, you can ask Claude Code to think more deeply.

**Trigger phrases for extended thinking:**

```
Think carefully about the best approach before making any changes.
```

```
Think step by step about how data flows through this system, then identify
where the bug could be.
```

```
Think harder about edge cases. What happens with empty inputs, null values,
extremely large datasets, and concurrent requests?
```

```
Before writing any code, analyze the trade-offs between using a queue vs.
a pub/sub pattern for this use case. Explain your reasoning, then implement
your recommended approach.
```

**When to use extended thinking:**
- Architecture decisions
- Complex debugging where the root cause is not obvious
- Performance optimization where multiple approaches exist
- Security-sensitive code where edge cases matter
- When the first attempt produced incorrect results

---

## 4. Multi-Step Task Orchestration

### Breaking Large Features into Sequential Prompts

The most common mistake with Claude Code is trying to do too much in a single prompt. Large features should be broken into a sequence of focused prompts, each building on the previous one.

### Example: Building a Complete REST API

Here is how to break down building a REST API into manageable prompts:

**Prompt 1 -- Project Setup:**
```
Set up a new Express project with TypeScript. Include:
- tsconfig.json with strict mode
- ESLint and Prettier configuration
- Basic src/index.ts with Express server setup
- nodemon for development
- A basic health check endpoint at GET /api/health
Run the server to make sure it works.
```

**Prompt 2 -- Database Layer:**
```
Add Prisma to the project. Create a schema with a User model that has:
id, email, name, passwordHash, role (enum: USER, ADMIN), createdAt, updatedAt.
Configure it for PostgreSQL. Generate and run the initial migration.
Create a seed script that adds 5 sample users.
```

**Prompt 3 -- CRUD Endpoints:**
```
Implement full CRUD endpoints for users:
- GET /api/users (list with pagination)
- GET /api/users/:id (single user)
- POST /api/users (create)
- PUT /api/users/:id (update)
- DELETE /api/users/:id (soft delete)

Use the controller-service-repository pattern. Add input validation using
zod. Return proper HTTP status codes and consistent error responses using the
format: { success: boolean, data?: any, error?: string }.
```

**Prompt 4 -- Authentication:**
```
Add JWT-based authentication:
- POST /api/auth/register (with password hashing via bcrypt)
- POST /api/auth/login (returns access + refresh tokens)
- POST /api/auth/refresh (exchange refresh token for new access token)
- Auth middleware that protects all /api/users routes
- Role-based access: only ADMIN can delete users

Store refresh tokens in the database. Set access token expiry to 15 minutes
and refresh token expiry to 7 days.
```

**Prompt 5 -- Testing:**
```
Write comprehensive tests for the API:
- Unit tests for the auth utility functions (JWT, password hashing)
- Unit tests for the user service (mock the repository layer)
- Integration tests for all API endpoints using supertest
- Use a test database (configure in .env.test)
- Add a test:coverage script that ensures >80% coverage

Run all tests and fix any failures.
```

### When to Use a Single Large Prompt vs. Multiple Smaller Ones

**Use a single large prompt when:**
- The task is self-contained (does not depend on reviewing intermediate results)
- All parts of the task follow obvious patterns
- You are confident about the approach and do not need to review mid-way
- The task can realistically fit in a single context window
- Example: "Create a React component with props, state, event handlers, and tests"

**Use multiple smaller prompts when:**
- Each step requires your review before proceeding
- The approach at step N depends on the outcome of step N-1
- The total task is too large for a single context window
- You want to course-correct as you go
- Different steps require fundamentally different types of work
- Example: "Build a full authentication system" (setup -> model -> endpoints -> middleware -> tests)

### Using /compact Between Major Steps

Long sessions accumulate a lot of context. Between major steps, use `/compact` to compress the conversation history and free up context space.

```
# After completing the database setup...
/compact

# Now the context is compressed. Provide fresh context for the next step:
The Express + Prisma project is set up with the User model and migrations
complete. Now implement the CRUD endpoints for users following the
controller-service-repository pattern.
```

**Pro tip:** After `/compact`, briefly restate the current project state and what you want next. The compacted context retains key information, but a brief re-orientation helps Claude Code pick up exactly where it left off.

---

## 5. Context Window Management

### Understanding the Context Window

Claude Code operates within a context window -- a limited amount of text it can "remember" at any given time. This includes:

- The system prompt and CLAUDE.md contents
- Every message you have sent in the current conversation
- Every file Claude Code has read
- Every command output Claude Code has seen
- Every file Claude Code has written or modified
- Claude Code's own reasoning and responses

When you exceed the context window, Claude Code does not crash -- it starts **forgetting the oldest information**. This is subtle and can lead to frustrating issues.

### Strategies to Maximize Effective Context

#### Strategy 1: Start with the Most Important Information

Put your most critical instructions and context at the beginning of the conversation. Due to how attention mechanisms work, information at the start and end of the context tends to be retained better than information in the middle.

```
# Good: Important context first
I'm working on a Next.js 14 app with the App Router. The database is
PostgreSQL with Prisma. We follow the repository pattern with dependency
injection. Here is what I need you to do: [task]

# Bad: Burying the important context
So I was working on this thing and I tried a few approaches and then I
thought maybe... [long preamble] ...anyway, it's a Next.js 14 app with
App Router and PostgreSQL with Prisma. [task]
```

#### Strategy 2: Use /compact Regularly

The `/compact` command compresses the conversation history, summarizing it to preserve key information while freeing up space. Use it:

- After completing a major task before starting the next one
- When the conversation has been going for 20+ exchanges
- When you notice Claude Code starting to forget earlier context
- Before starting a different type of task in the same session

```
/compact
```

You can also provide a focus area when compacting:

```
/compact focus on the authentication implementation we just completed
```

#### Strategy 3: Reference Specific Files

Instead of pasting large code blocks into the chat, tell Claude Code where to find the code.

```
# Bad: Pasting 200 lines of code into the chat
Here's my UserService.ts file:
[200 lines of code]
Fix the bug in the updateUser method.

# Good: Pointing Claude Code to the file
Fix the bug in the updateUser method in src/services/UserService.ts. The
method is not properly validating email uniqueness before updating.
```

Claude Code will read the file itself, and the file contents will be part of the context -- but only once, rather than having both your pasted version and the file read.

#### Strategy 4: Use --continue for Session Persistence

If you need to exit Claude Code and come back later, use the `--continue` flag to resume the previous session:

```bash
claude --continue
```

This restores the previous conversation context, so you can pick up where you left off without re-explaining everything.

For resuming a specific conversation:

```bash
claude --resume
```

This lets you select from previous conversations to resume.

### Signs You Are Running Low on Context

Watch for these warning signs that your context window is getting full:

1. **Claude Code forgets earlier instructions**: You said "use PostgreSQL" at the start, but now it is writing MySQL queries.
2. **Repeated questions**: Claude Code asks about something you already explained.
3. **Inconsistent naming**: Functions, variables, or files start being named differently than what was established.
4. **Less coherent responses**: Answers become more generic and less specific to your codebase.
5. **Missing constraints**: Claude Code starts violating constraints you set earlier ("do not modify the API schema").
6. **Claude Code warns you**: Claude Code may tell you that the context is getting long and suggest compacting.

**What to do when context is full:**

```bash
# Option 1: Compact the current conversation
/compact

# Option 2: Start fresh with key context
/clear

# Then provide a concise summary:
I'm building a REST API with Express + TypeScript + Prisma + PostgreSQL.
The project structure follows controller-service-repository pattern.
Authentication is implemented with JWT. We've completed: user CRUD, auth
endpoints, and middleware. Now I need to add: [next task].
```

---

## 6. The CLAUDE.md Prompting Strategy

### What Is CLAUDE.md?

CLAUDE.md is a special file that Claude Code reads automatically at the start of every session. Think of it as a **persistent system prompt** that gives Claude Code project-specific knowledge, coding standards, and instructions.

Claude Code looks for CLAUDE.md in multiple locations (highest to lowest priority):

1. **Repository root**: `./CLAUDE.md` -- project-wide settings
2. **Subdirectories**: `./src/CLAUDE.md` -- directory-specific settings
3. **Home directory**: `~/.claude/CLAUDE.md` -- your personal global settings

### Why CLAUDE.md Matters

Without CLAUDE.md, every new conversation starts from zero. You have to re-explain your tech stack, coding standards, naming conventions, and project structure every single time. CLAUDE.md solves this by providing persistent context.

### Anatomy of an Advanced CLAUDE.md

Here is a comprehensive CLAUDE.md template broken down by section:

```markdown
# Project: E-Commerce Platform

## Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand
- **Backend**: Express.js, TypeScript, Prisma ORM
- **Database**: PostgreSQL 15
- **Cache**: Redis 7
- **Testing**: Jest, React Testing Library, Supertest
- **CI/CD**: GitHub Actions, Docker, AWS ECS

## Project Structure
```
src/
  app/            # Next.js App Router pages
  components/     # Shared React components
  hooks/          # Custom React hooks
  lib/            # Utility functions and configurations
  server/
    controllers/  # Request handlers
    services/     # Business logic
    repositories/ # Data access layer
    middleware/   # Express middleware
    routes/       # Route definitions
  types/          # Shared TypeScript types
  __tests__/      # Test files mirror src/ structure
```

## Architecture Decisions
- **Repository Pattern**: All database access goes through repository classes.
  Never call Prisma directly from services or controllers.
- **Dependency Injection**: Services receive their dependencies through
  constructor parameters. Never import repositories directly in services.
- **Error Handling**: Use custom error classes from src/lib/errors.ts. Never
  throw raw Error objects. All API errors must include a code and message.
- **Authentication**: JWT-based with access + refresh tokens. Auth middleware
  is in src/server/middleware/auth.ts. Never bypass auth for protected routes.

## Coding Standards
- Use functional components with hooks (no class components)
- Use named exports (not default exports)
- Use absolute imports with the @/ prefix
- File naming: camelCase for utilities, PascalCase for components
- All functions must have explicit TypeScript return types
- No `any` types -- use `unknown` with type guards instead
- Prefer `const` over `let`, never use `var`
- Maximum function length: 30 lines (excluding tests)
- All public functions must have JSDoc comments

## Naming Conventions
- **Components**: PascalCase (UserProfile.tsx)
- **Hooks**: camelCase with "use" prefix (useAuth.ts)
- **Utilities**: camelCase (formatDate.ts)
- **Types**: PascalCase with no prefix (UserProfile, not IUserProfile)
- **Constants**: UPPER_SNAKE_CASE
- **Database tables**: snake_case plural (user_profiles)
- **API endpoints**: kebab-case (/api/user-profiles)

## Commands
- `npm run dev` -- Start development server (port 3000)
- `npm run build` -- Production build
- `npm test` -- Run all tests
- `npm run test:watch` -- Run tests in watch mode
- `npm run test:coverage` -- Run tests with coverage report
- `npm run lint` -- Run ESLint
- `npm run lint:fix` -- Auto-fix ESLint issues
- `npm run db:migrate` -- Run Prisma migrations
- `npm run db:seed` -- Seed the database
- `npm run db:studio` -- Open Prisma Studio

## Common Patterns

### Creating a New API Endpoint
1. Define types in src/types/
2. Create repository in src/server/repositories/
3. Create service in src/server/services/
4. Create controller in src/server/controllers/
5. Define routes in src/server/routes/
6. Add validation schemas using zod
7. Write tests for service and controller layers

### Creating a New Component
1. Create component file in src/components/
2. Use TypeScript interface for props (not type alias)
3. Add to barrel export in src/components/index.ts
4. Write tests in src/__tests__/components/
5. Add Storybook story if it's a UI component

## Anti-Patterns (DO NOT DO THESE)
- Do NOT use `useEffect` for data fetching (use React Query / server components)
- Do NOT store sensitive data in localStorage
- Do NOT use inline styles (use Tailwind classes)
- Do NOT use `console.log` for debugging (use the Logger utility)
- Do NOT catch errors silently (always log or re-throw)
- Do NOT use string concatenation for SQL queries
- Do NOT commit .env files

## Current Sprint Focus
- Implementing the product review system
- Migrating from REST to GraphQL for the catalog service
- Performance optimization for the product listing page
```

### CLAUDE.md Best Practices

1. **Keep it current**: Update CLAUDE.md as your project evolves. Outdated instructions are worse than no instructions.

2. **Be specific**: "Follow good coding practices" is useless. "Use named exports, functional components with hooks, and explicit TypeScript return types" is actionable.

3. **Include commands**: Claude Code can run your build, test, and lint commands, but only if it knows what they are.

4. **Document patterns with examples**: Instead of just saying "use the repository pattern," show what a repository looks like in your project.

5. **Use directory-level CLAUDE.md files**: If different parts of your codebase have different conventions, add CLAUDE.md files in subdirectories.

6. **Include anti-patterns**: Telling Claude Code what NOT to do is just as valuable as telling it what to do.

---

## 7. Debugging with Claude Code

Claude Code is an exceptionally effective debugging partner. It can read code, read logs, run tests, add instrumentation, form hypotheses, and iterate on fixes -- all autonomously.

### Providing Error Messages Directly

The simplest and often most effective debugging approach: paste the error directly into Claude Code.

**Example 1 -- Runtime Error:**
```
I get this error when I click the Submit button on the registration form:

TypeError: Cannot read properties of undefined (reading 'email')
    at validateForm (src/utils/validation.ts:23:15)
    at handleSubmit (src/components/RegistrationForm.tsx:47:12)
    at HTMLFormElement.callCallback (react-dom.development.js:4164:14)

Fix this bug.
```

**Example 2 -- Build Error:**
```
The TypeScript build is failing with these errors:

src/services/UserService.ts(34,5): error TS2322: Type 'string | undefined'
is not assignable to type 'string'.
src/services/UserService.ts(67,12): error TS2345: Argument of type 'Partial<User>'
is not assignable to parameter of type 'User'.

Fix both type errors without using `as` type assertions or `any`.
```

**Example 3 -- Test Failure:**
```
Three tests are failing after my last change. Here is the output:

FAIL src/__tests__/services/OrderService.test.ts
  OrderService
    createOrder
      x should calculate total with tax (15ms)
      x should apply discount codes (12ms)
      x should reject orders with out-of-stock items (8ms)

Expected: 107.50
Received: 100.00

The tests were passing before I updated the tax calculation logic in
src/services/OrderService.ts. Fix my implementation to pass the tests.
Do not modify the tests.
```

### Having Claude Code Read Logs

Claude Code can read log files and diagnose issues from them.

```
Read the last 100 lines of logs/app.log and diagnose why the payment
processing is failing for orders over $1000. Check if it's related to
the timeout settings or the payment gateway configuration.
```

```
Read the nginx error log at /var/log/nginx/error.log and figure out why
some API requests are returning 502 errors. Cross-reference with the app
logs at logs/app.log to find the root cause.
```

```
The Docker container keeps restarting. Read the output of
`docker logs my-app --tail 200` and diagnose the issue.
```

### Stack Trace Analysis

Claude Code is excellent at reading stack traces and tracing the execution path to find root causes.

```
Here is a stack trace from our production error monitoring:

Error: ECONNREFUSED 127.0.0.1:6379
    at TCPConnectWrap.afterConnect [as oncomplete] (net.js:1141:16)
    at RedisClient.connect (src/lib/redis.ts:23:5)
    at CacheService.get (src/services/CacheService.ts:15:22)
    at UserService.getProfile (src/services/UserService.ts:45:18)
    at UserController.getUser (src/controllers/UserController.ts:28:30)

This happens intermittently in production. Diagnose the issue and add
proper connection retry logic and fallback behavior so the app doesn't
crash when Redis is temporarily unavailable.
```

### Using Claude Code to Add Strategic Logging

When a bug is hard to reproduce, have Claude Code add targeted logging to narrow down the issue.

```
I have an intermittent bug where order totals are sometimes calculated
incorrectly. I can't reproduce it consistently. Add detailed debug
logging to the entire order calculation pipeline:
- src/services/OrderService.ts (calculateTotal method)
- src/services/TaxService.ts (calculateTax method)
- src/services/DiscountService.ts (applyDiscount method)

Log input parameters, intermediate values, and return values at each
step. Use our existing Logger utility with the DEBUG level. Make sure
the logging can be turned on/off with an environment variable
(DEBUG_ORDER_CALC=true).
```

### Rubber Duck Debugging with Claude Code

Sometimes the best way to debug is to explain the problem to someone. Claude Code makes an excellent rubber duck -- but one that can actually respond with insights.

```
I'm trying to understand why the WebSocket connections are dropping
every 30 seconds. Walk me through the entire connection lifecycle in our
codebase:
1. How does the client establish the connection? (check src/client/ws.ts)
2. How does the server handle it? (check src/server/wsHandler.ts)
3. What keepalive/ping-pong mechanism do we have?
4. What timeouts are configured?
5. Is there a proxy or load balancer configuration that might affect this?

After analyzing the flow, tell me where the 30-second timeout is coming
from and how to fix it.
```

This approach is powerful because Claude Code will actually read all those files, trace the execution path, and often find the issue faster than you could by reading the code yourself.

---

## 8. Code Review with Claude Code

### Comprehensive Code Review

Claude Code can act as a thorough code reviewer, catching bugs, security issues, and code quality problems.

**General review:**
```
Review the changes I've made in the current git diff for:
1. Bugs or logic errors
2. Security vulnerabilities
3. Performance issues
4. Code quality and readability
5. Missing error handling
6. Missing edge cases

Be thorough and specific. For each issue, tell me the file, line, and
what the problem is.
```

**Focused security review:**
```
Do a security review of the authentication system in src/server/auth/.
Check for:
- SQL injection vulnerabilities
- XSS attack vectors
- CSRF protection
- Proper password hashing (algorithm, salt rounds)
- JWT implementation issues (algorithm, expiry, secret management)
- Rate limiting on auth endpoints
- Information leakage in error messages
- Session fixation risks
```

**Performance review:**
```
Review src/services/ReportService.ts for performance issues. This service
generates reports from large datasets (100k+ rows). Check for:
- N+1 query problems
- Missing database indexes
- Unnecessary data loading
- Memory-intensive operations that could be streamed
- Opportunities for caching
- Blocking operations that should be async
```

### Reviewing Against Best Practices

```
Compare my React component at src/components/UserDashboard.tsx against
React best practices:
- Are hooks used correctly (dependency arrays, cleanup)?
- Is state management appropriate (local vs. global)?
- Are there unnecessary re-renders?
- Is the component properly memoized where needed?
- Does it follow the single responsibility principle?
- Is error handling adequate?
- Is it accessible (ARIA attributes, keyboard navigation)?
```

### Reviewing Pull Requests

Claude Code can review PRs directly using git commands:

```
Review the PR at branch feature/user-search against main. Read the diff,
understand the changes, and provide a thorough code review covering:
- Correctness of the implementation
- Test coverage
- Code quality
- Potential issues

Format your review as a list of comments I can add to the PR.
```

Or using GitHub CLI integration:

```
Run `gh pr diff 142` and review the changes. Provide a structured review
with:
- Summary of changes
- Approval recommendation (approve, request changes, or comment)
- Specific line-level feedback
```

### Getting Architecture Feedback

```
I'm planning to add real-time notifications to the app. Here is my
proposed architecture:
- WebSocket server running alongside the Express API
- Redis pub/sub for distributing messages across server instances
- PostgreSQL table for notification persistence
- React context + custom hook for the client-side

Review this architecture. What are the potential issues? What would you
change? Are there simpler alternatives that would work for our scale
(~1000 concurrent users)?
```

```
We currently have a monolithic Express app. I'm considering splitting
the order processing into a separate microservice. Read the current
codebase structure and tell me:
1. What are the boundaries between order processing and the rest?
2. What shared dependencies would need to be extracted?
3. What communication pattern would you recommend?
4. Is this actually worth doing at our current scale?
```

---

## 9. Practical Exercises

### Exercise 1: Prompt Improvement (Beginner)

**Task:** Rewrite these vague prompts into effective Claude Code prompts using the principles from this module.

**Vague prompt 1:**
```
Fix my code
```

**Vague prompt 2:**
```
Add a button
```

**Vague prompt 3:**
```
Make it faster
```

**Vague prompt 4:**
```
The tests are broken
```

**Vague prompt 5:**
```
Add auth to my app
```

**Goal:** Each rewritten prompt should include: the specific task, relevant file paths, context about the current state, constraints, and what success looks like. Write each prompt as if you were delegating the task to a senior developer who has never seen your codebase.

---

### Exercise 2: The STAR Pattern in Practice (Beginner-Intermediate)

**Task:** Write prompts using the STAR pattern for each of these scenarios:

1. Your e-commerce app has no search functionality. Users have been requesting the ability to search for products by name and category.

2. The application's API response times have degraded from 100ms to 800ms over the past month as the database has grown from 10K to 500K records.

3. A junior developer added a feature but did not write any tests. The feature is a comment system on blog posts.

**Goal:** Each prompt should have clearly identifiable Situation, Task, Action, and Result sections. The prompts should be detailed enough for Claude Code to execute autonomously.

---

### Exercise 3: Multi-Step Orchestration (Intermediate)

**Task:** Plan a sequence of 6-8 prompts to build a **blog platform** with the following features:
- User registration and login
- Create, edit, and delete blog posts (Markdown support)
- Comment system with nested replies
- Tag-based categorization
- Full-text search
- RSS feed generation

**Rules:**
- Each prompt should build on the previous one
- Include what you would verify after each prompt before moving to the next
- Identify where you would use `/compact`
- Note which prompts could be combined and which must be separate

**Goal:** The sequence should be logically ordered, with each step producing a verifiable, working increment.

---

### Exercise 4: Debugging Prompt Crafting (Intermediate-Advanced)

**Task:** You are debugging a production issue. The symptom is: "Some users report that their shopping cart randomly loses items. It does not happen to all users, and it does not happen consistently."

Write a sequence of debugging prompts for Claude Code that:
1. Investigate the cart state management
2. Add strategic logging
3. Analyze the logs for patterns
4. Form and test hypotheses
5. Implement and verify the fix

**Goal:** Your prompts should guide Claude Code through a systematic debugging process, avoiding the temptation to guess at the solution too early.

---

### Exercise 5: CLAUDE.md Creation (Advanced)

**Task:** Create a production-grade CLAUDE.md for a project with these characteristics:
- **Frontend**: React 19 with TypeScript, Vite, Tailwind CSS, React Query
- **Backend**: Fastify with TypeScript, Drizzle ORM
- **Database**: PostgreSQL with Redis for caching
- **Testing**: Vitest for unit tests, Playwright for E2E tests
- **Deployment**: Docker containers on AWS ECS with Terraform
- **Team size**: 5 developers
- **Key concerns**: Type safety, performance, accessibility

Your CLAUDE.md should include:
1. Tech stack and project structure
2. Architecture decisions and their rationale
3. Coding standards with specific examples
4. Anti-patterns with explanations of why they are bad
5. Common workflows (new feature, bug fix, database migration)
6. Build, test, and deployment commands
7. Performance budgets and requirements
8. Accessibility requirements

**Goal:** Another developer on your team should be able to use your CLAUDE.md and get consistent, high-quality output from Claude Code without any additional explanation.

---

## 10. Key Takeaways

1. **Claude Code is an agent, not a chatbot.** Write task-oriented prompts with specific instructions, context, and constraints. Do not have a conversation -- delegate work.

2. **Specificity is your superpower.** The more precise your prompt (file paths, error messages, expected behavior, technology choices), the better the result. Vague prompts produce vague code.

3. **Use proven prompting patterns.** STAR, Constraint, Example, Checklist, and Iterative patterns give you reusable frameworks for any task.

4. **Guide the agentic loop, don't fight it.** Understand when to let Claude Code explore and when to be prescriptive. Use mid-task corrections to steer, not restart.

5. **Break large tasks into sequential prompts.** Build incrementally, verify at each step, and use `/compact` between major phases to manage context.

6. **Manage your context window proactively.** Start with important context, reference files instead of pasting them, use `/compact` regularly, and watch for signs of context degradation.

7. **CLAUDE.md is your highest-leverage investment.** A well-maintained CLAUDE.md file eliminates repetitive instructions and ensures consistency across all your Claude Code sessions.

8. **Debugging with Claude Code is a superpower.** Paste errors directly, have Claude Code read logs, add strategic instrumentation, and use it for rubber duck debugging.

9. **Use Claude Code for code review.** It catches bugs, security issues, and code quality problems consistently. Make it part of your development workflow.

10. **Iterate and improve your prompts.** When Claude Code produces suboptimal results, refine your prompt rather than starting over. Every improved prompt is a reusable template for the future.

---

## What's Next?

In **[Module 5: Sub-agents & Multi-Agent Workflows](../module-05-sub-agents/README.md)**, you will learn how to:
- Use Claude Code's sub-agent capabilities to parallelize work
- Orchestrate multiple agents for complex tasks
- Build multi-agent workflows for large-scale code changes
- Understand when sub-agents help and when they add unnecessary complexity

This builds directly on the prompting skills you have learned here -- because every sub-agent receives a prompt, and the quality of that prompt determines the quality of the sub-agent's work.

---

| Previous Module | Course Home | Next Module |
|:---|:---:|---:|
| [Module 3: Core Commands & Workflows](../module-03-core-commands/README.md) | [Course Home](../../README.md) | [Module 5: Sub-agents & Multi-Agent Workflows](../module-05-sub-agents/README.md) |
