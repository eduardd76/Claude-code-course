# Module 7: Claude Code Skills & Automation

> **Course:** The Complete Claude Code Course (Module 7 of 10)
>
> **Duration:** ~75 minutes
>
> **Prerequisites:** Modules 1-6, familiarity with your project's development workflow, basic shell scripting knowledge

---

## Learning Objectives

By the end of this module, you will be able to:

- **Understand** the Claude Code Skills system and how custom slash commands work
- **Create** custom skills that encode your team's workflows into reusable commands
- **Automate** repetitive development tasks using Claude Code in headless mode
- **Build** a reusable skill library tailored to your project and team
- **Integrate** Claude Code into CI/CD pipelines, git hooks, and shell scripts
- **Distinguish** between project-level and user-level skills and when to use each

---

## 1. What Are Claude Code Skills?

Skills are **custom, reusable slash commands** that extend Claude Code's capabilities with specialized prompts. Think of them as "macros" or "recipes" for common tasks — they encode a specific workflow, set of instructions, or analysis pattern into a single command you can invoke at any time.

### Why Skills Matter

Every development team has recurring tasks: code reviews with specific criteria, component scaffolding that follows conventions, deployment checklists, documentation generation, and more. Without skills, you would type (or paste) the same detailed prompt every time you need to perform one of these tasks. Skills solve this by letting you **write the prompt once and invoke it forever**.

### How Skills Work

At their core, skills are simple **Markdown files** stored in a specific directory. When you invoke a skill with a slash command, Claude Code reads the corresponding Markdown file and uses its contents as the prompt. The mechanism is straightforward:

1. You create a file named `my-skill.md` in the `.claude/commands/` directory
2. You write your detailed instructions inside that file
3. You invoke it in Claude Code by typing `/my-skill`
4. Claude Code reads the Markdown file and executes the instructions as if you had typed them

```
You type:       /review
Claude reads:   .claude/commands/review.md
Claude does:    Executes the instructions in that file against your codebase
```

### The Mental Model

| Concept | Analogy |
|---|---|
| **Skill file** | A saved recipe — detailed steps for a specific dish |
| **Slash command** | Calling the recipe by name instead of reciting every step |
| **$ARGUMENTS** | Ingredient substitutions — customize the recipe each time |
| **Project skills** | The team cookbook — shared recipes everyone follows |
| **User skills** | Your personal cookbook — your own favorite recipes |

Skills transform Claude Code from a general-purpose AI assistant into a **specialized tool that understands your exact workflows**.

---

## 2. Built-in Skills

Before creating custom skills, it is important to know the built-in commands that ship with Claude Code. These are always available regardless of your project or configuration.

### Core Built-in Commands

| Command | Purpose | Details |
|---|---|---|
| `/init` | Initialize project memory | Creates a `CLAUDE.md` file by analyzing your project structure, conventions, and common commands |
| `/compact` | Compress conversation context | Summarizes the current conversation to free up context window space while retaining key information |
| `/help` | Show help information | Displays available commands, usage tips, and configuration options |
| `/clear` | Clear conversation | Resets the conversation history entirely, starting a fresh session |
| `/cost` | Show token usage | Displays token consumption and estimated cost for the current session |
| `/model` | Switch model | Change the underlying Claude model (e.g., switch between Sonnet and Opus) |
| `/doctor` | Diagnose issues | Checks your Claude Code installation, API keys, permissions, and configuration for common problems |
| `/review` | Code review | Reviews recent code changes (from git diff) and provides feedback |
| `/pr-comments` | PR comment review | Fetches and displays comments from a pull request for you to address |
| `/terminal-setup` | Configure terminal | Helps set up your terminal for optimal Claude Code usage |

### Using Built-in Commands

Built-in commands are invoked the same way as custom skills — just type the command during an interactive session:

```bash
$ claude

> /init
# Claude Code analyzes your project and generates a CLAUDE.md file

> /compact
# Claude Code compresses the conversation context

> /cost
# Shows: Tokens used: 45,231 | Estimated cost: $0.12
```

### When to Use Built-in vs Custom Skills

Built-in skills cover **universal developer needs** — initialization, context management, diagnostics. Custom skills cover **your specific needs** — your code review checklist, your deployment process, your component conventions. Think of built-in skills as the operating system and custom skills as your installed applications.

---

## 3. Creating Custom Skills

This is where the real power begins. Custom skills let you encode any workflow, checklist, analysis pattern, or generation template into a reusable command.

### Directory Structure

Custom skills live in the `.claude/commands/` directory within your project:

```
your-project/
├── .claude/
│   └── commands/
│       ├── review.md            # Invoked as /review
│       ├── test-fix.md          # Invoked as /test-fix
│       ├── deploy.md            # Invoked as /deploy
│       ├── create-component.md  # Invoked as /create-component
│       ├── add-endpoint.md      # Invoked as /add-endpoint
│       └── check-security.md    # Invoked as /check-security
├── CLAUDE.md
├── src/
└── ...
```

The **file name** (minus the `.md` extension) becomes the **slash command name**. Use lowercase with hyphens for multi-word names.

| File Name | Command |
|---|---|
| `review.md` | `/review` |
| `test-fix.md` | `/test-fix` |
| `create-component.md` | `/create-component` |
| `deploy-staging.md` | `/deploy-staging` |

### Your First Skill: A Code Review Command

Let us walk through creating a skill step by step.

**Step 1:** Create the commands directory if it does not exist:

```bash
mkdir -p .claude/commands
```

**Step 2:** Create the skill file at `.claude/commands/review.md`:

```markdown
Review the current git diff for the following categories:

1. **Bugs**: Logic errors, off-by-one errors, null pointer issues, race conditions,
   incorrect type coercions, unhandled promise rejections
2. **Security**: SQL injection, XSS vulnerabilities, hardcoded secrets or API keys,
   authentication bypasses, insecure deserialization, missing input validation
3. **Performance**: N+1 queries, unnecessary re-renders, memory leaks, missing
   database indexes for new queries, unbounded list operations, synchronous blocking
4. **Code Quality**: DRY violations, unclear variable/function naming, missing error
   handling, overly complex functions (high cyclomatic complexity), dead code
5. **Tests**: Missing test coverage for new code paths, assertions that do not
   actually test behavior, brittle tests coupled to implementation details

Format your review as:

### CRITICAL
Issues that must be fixed before merge. These are bugs, security vulnerabilities,
or data loss risks.

### WARNING
Issues that should be fixed. These are performance problems, maintainability
concerns, or missing error handling.

### SUGGESTION
Nice-to-have improvements. These are style preferences, minor refactors, or
optional optimizations.

For every issue found:
- Reference the specific file name and line number
- Explain WHY it is a problem (not just WHAT is wrong)
- Provide a concrete fix or code suggestion

If the diff is clean and you find no issues, say so explicitly rather than
inventing problems.
```

**Step 3:** Use the skill in Claude Code:

```bash
$ claude

> /review
# Claude Code reads .claude/commands/review.md and executes a thorough
# code review of your current git diff
```

### Example: Component Generator Skill

File: `.claude/commands/create-component.md`

```markdown
Create a new React component with the name: $ARGUMENTS

Follow these project conventions:

1. Create the component directory at src/components/$ARGUMENTS/
2. Use TypeScript with properly defined Props interface
3. Use our existing design system components from src/components/ui/
4. Use CSS Modules for styling (not inline styles or styled-components)
5. Include comprehensive unit tests using Vitest and React Testing Library
6. Include a Storybook story with multiple variants
7. Export the component from the components barrel file (src/components/index.ts)

Required files to create:

- src/components/$ARGUMENTS/index.tsx
  - Named export (not default export)
  - Props interface exported separately
  - Proper JSDoc comment on the component

- src/components/$ARGUMENTS/$ARGUMENTS.module.css
  - BEM-style class naming
  - Use CSS custom properties from our design tokens

- src/components/$ARGUMENTS/$ARGUMENTS.test.tsx
  - Test rendering with default props
  - Test all interactive behaviors
  - Test accessibility (use axe-core)
  - Test edge cases (empty data, error states, loading states)

- src/components/$ARGUMENTS/$ARGUMENTS.stories.tsx
  - Default story
  - All major variants as separate stories
  - Interactive args using Storybook controls

After creating all files:
1. Add the export to src/components/index.ts
2. Run the tests to make sure they pass
3. Run the linter to make sure there are no style issues
```

Usage:

```bash
> /create-component UserProfile
# Creates a complete UserProfile component with tests, stories, and styles

> /create-component SearchBar
# Creates a complete SearchBar component following the same conventions
```

### Example: Database Migration Skill

File: `.claude/commands/migrate.md`

```markdown
Create a database migration for: $ARGUMENTS

Follow this workflow:

1. **Generate the migration file**
   - Use our ORM's CLI to generate a new timestamped migration file
   - For Prisma: update schema.prisma, then run `npx prisma migrate dev --name $ARGUMENTS`
   - For TypeORM: `npx typeorm migration:create src/migrations/$ARGUMENTS`
   - For Knex: `npx knex migrate:make $ARGUMENTS`

2. **Write the migration logic**
   - Implement the `up` migration with the requested schema changes
   - Implement the `down` migration that fully reverses the `up` changes
   - Add appropriate indexes for any new columns used in WHERE clauses or JOINs
   - Add NOT NULL constraints with sensible defaults for existing rows

3. **Run the migration in development**
   - Execute the migration against the development database
   - Verify it completes without errors

4. **Update schema documentation**
   - Update any schema documentation files (docs/schema.md, ERD, etc.)
   - Update relevant TypeScript types/interfaces if applicable
   - Update any seed data files if the new schema requires it

5. **Verify reversibility**
   - Run the down migration to confirm it reverses cleanly
   - Run the up migration again to confirm it re-applies cleanly
   - This ensures safe rollback in production

Report the migration file path and a summary of changes when complete.
```

### Example: Test Fix Skill

File: `.claude/commands/test-fix.md`

```markdown
Diagnose and fix the currently failing tests.

Workflow:

1. **Run the test suite** and capture the output:
   - Use `npm test` (or the project's configured test command)
   - Identify all failing tests by file and test name

2. **For each failing test, determine the root cause:**
   - Is the test itself wrong (outdated assertion, wrong mock, stale snapshot)?
   - Is the implementation wrong (bug in the code the test covers)?
   - Is it a flaky test (timing, order-dependent, environment-dependent)?

3. **Apply the appropriate fix:**
   - If the implementation is wrong: fix the source code, not the test
   - If the test is outdated: update the test to match the correct current behavior
   - If the test is flaky: make it deterministic (mock timers, fix ordering, etc.)
   - If a snapshot is stale: update the snapshot only after verifying correctness

4. **Re-run the full test suite** to confirm:
   - The previously failing tests now pass
   - No previously passing tests have been broken
   - All tests pass cleanly

5. **Report what was fixed and why** for each test.

IMPORTANT: Never "fix" a test by deleting it or making its assertions trivially true.
The goal is to have a correct, comprehensive test suite — not a passing one at any cost.
```

---

## 4. The $ARGUMENTS Variable

The `$ARGUMENTS` placeholder is what makes skills dynamic. It captures everything the user types after the slash command and injects it into the skill's prompt.

### Basic Usage

When you invoke a skill with additional text, that text becomes the value of `$ARGUMENTS`:

```bash
> /create-component UserAvatar
# $ARGUMENTS = "UserAvatar"

> /migrate add-email-verification-columns
# $ARGUMENTS = "add-email-verification-columns"

> /deploy staging v2.3.1
# $ARGUMENTS = "staging v2.3.1"
```

### Single Argument Skills

For skills that expect a single value, use `$ARGUMENTS` directly:

File: `.claude/commands/explain.md`

```markdown
Explain the following file or module in detail: $ARGUMENTS

Provide:
1. A high-level summary of what it does (2-3 sentences)
2. A breakdown of each exported function/class/type
3. How it connects to other parts of the codebase (imports and dependents)
4. Any notable patterns or design decisions
5. Potential improvements or technical debt
```

```bash
> /explain src/services/billing.ts
# Claude reads and explains the billing service in depth
```

### Multi-Argument Skills

For skills that expect multiple values, write your prompt to parse them:

File: `.claude/commands/compare.md`

```markdown
Compare the following two files or modules: $ARGUMENTS

The first argument is the first file path, and the second argument is the second
file path (separated by a space).

Analyze:
1. Structural similarities and differences
2. Shared patterns or duplicated logic that could be extracted
3. Inconsistencies in error handling, naming, or conventions
4. Which approach is better and why (if applicable)
5. Refactoring opportunities to reduce duplication
```

```bash
> /compare src/services/billing.ts src/services/payments.ts
# $ARGUMENTS = "src/services/billing.ts src/services/payments.ts"
# Claude parses the two paths and compares them
```

### Handling Missing Arguments

Write your skills defensively to handle cases where no arguments are provided:

File: `.claude/commands/add-endpoint.md`

```markdown
Create a new API endpoint. Details: $ARGUMENTS

If no arguments were provided (i.e., $ARGUMENTS is empty), ask the user for:
1. HTTP method (GET, POST, PUT, DELETE, PATCH)
2. Route path (e.g., /api/users/:id/profile)
3. Brief description of what the endpoint does
4. Authentication requirement (public, authenticated, admin-only)

Once you have the details, create the endpoint following our project conventions:
- Route handler in src/routes/
- Controller logic in src/controllers/
- Validation schema in src/validators/
- Unit tests in src/routes/__tests__/
- Update the route index to register the new route
```

### Advanced Argument Patterns

You can instruct the skill to parse structured arguments:

File: `.claude/commands/crud.md`

```markdown
Generate a complete CRUD module. Configuration: $ARGUMENTS

Parse $ARGUMENTS as follows:
- First word: The resource name (e.g., "Product")
- Remaining words: Comma-separated field definitions (e.g., "name:string, price:number, active:boolean")

Example usage: /crud Product name:string, price:number, description:string, active:boolean

Generate:
1. Database model/schema with the specified fields
2. CRUD route handlers (Create, Read, Update, Delete, List)
3. Input validation schemas
4. Unit tests for all endpoints
5. TypeScript interfaces/types
```

---

## 5. Project-Level vs User-Level Skills

Claude Code supports two locations for skill files, each serving a different purpose.

### Project-Level Skills

**Location:** `.claude/commands/` in the project root

Project-level skills are specific to a single codebase and are meant to be **shared with the entire team through version control**.

```
my-project/
├── .claude/
│   └── commands/
│       ├── review.md          # Team's code review standards
│       ├── create-component.md # Project's component conventions
│       ├── deploy-staging.md  # Project-specific deployment steps
│       └── migrate.md         # Project-specific migration workflow
├── .gitignore
├── package.json
└── src/
```

**When to use project-level skills:**

- The skill references project-specific conventions, paths, or tools
- The skill should be consistent across all team members
- The skill encodes team agreements (review criteria, code standards, deployment checklists)
- The skill references project-specific directory structures

**Version control:** Add `.claude/commands/` to your git repository so the entire team benefits:

```bash
# These should be committed to git
git add .claude/commands/
git commit -m "Add team code review and component generator skills"
```

### User-Level Skills

**Location:** `~/.claude/commands/` in your home directory

User-level skills are your **personal productivity toolkit**. They are available in every project you work on, regardless of whether that project has its own skills.

```
~/.claude/
└── commands/
    ├── explain.md          # Your preferred explanation format
    ├── refactor.md         # Your refactoring workflow
    ├── standup.md          # Generate your daily standup notes
    ├── learn.md            # Explain unfamiliar code for learning
    └── quick-test.md       # Your personal test-writing preferences
```

**When to use user-level skills:**

- The skill is project-agnostic (works in any codebase)
- The skill encodes your personal preferences or workflow
- The skill is a general-purpose utility (explain code, generate docs, etc.)
- You want the skill available everywhere without per-project setup

### Precedence Rules

When a project-level skill and a user-level skill have the **same name**, the project-level skill takes precedence. This allows projects to override your personal defaults when needed:

```
~/.claude/commands/review.md           # Your personal review checklist
my-project/.claude/commands/review.md  # This project's specific review checklist

# Inside my-project:
> /review
# Uses my-project/.claude/commands/review.md (project wins)

# Inside another-project (no project-level review.md):
> /review
# Uses ~/.claude/commands/review.md (falls back to user level)
```

### Recommended Organization

Here is a practical split between project and user skills:

| Skill Type | Location | Examples |
|---|---|---|
| **Project skills** | `.claude/commands/` | `/review`, `/create-component`, `/deploy`, `/migrate`, `/add-endpoint` |
| **User skills** | `~/.claude/commands/` | `/explain`, `/learn`, `/standup`, `/refactor`, `/quick-test`, `/summarize` |

---

## 6. Advanced Skill Patterns

Once you understand the basics, you can build sophisticated skills that handle complex, multi-step workflows.

### Pattern 1: The Workflow Skill

Workflow skills chain multiple steps together with conditional logic. They are ideal for processes that must follow a specific order with validation at each stage.

File: `.claude/commands/deploy-staging.md`

```markdown
# Deploy to Staging

Execute the following deployment workflow. Stop immediately if any step fails
and report the failure with full details.

## Pre-flight Checks
1. Verify we are on the `main` branch (or a release branch matching `release/*`)
2. Verify there are no uncommitted changes (`git status --porcelain` should be empty)
3. Verify the local branch is up to date with the remote (`git fetch && git status`)

## Quality Gates
4. Run the full test suite: `npm test`
   - All tests must pass. Zero failures allowed.
5. Run the linter: `npm run lint`
   - No errors allowed. Warnings are acceptable.
6. Run the type checker: `npm run typecheck`
   - No type errors allowed.
7. Run the build: `npm run build`
   - Build must complete successfully.

## Deployment
8. Deploy to staging: `npm run deploy:staging`
9. Wait for the deployment to complete (check deployment status)

## Post-Deployment Verification
10. Run smoke tests against staging: `npm run test:smoke -- --env=staging`
11. Check application health endpoint: `curl -f https://staging.example.com/health`

## Report
12. Provide a deployment summary:
    - Git commit SHA deployed
    - Time taken for the full process
    - Test results summary
    - Any warnings encountered
    - Staging URL for manual verification

If any step fails, provide:
- Which step failed
- The full error output
- Suggested fix or next steps
```

### Pattern 2: The Analyzer Skill

Analyzer skills examine code and produce structured reports. They are read-only (no modifications) and focus on insight.

File: `.claude/commands/analyze-component.md`

```markdown
# Analyze Component

Perform a comprehensive analysis of the component at: $ARGUMENTS

## Accessibility Audit (WCAG 2.1 AA)
- Check for proper semantic HTML elements
- Verify all interactive elements are keyboard accessible
- Ensure sufficient color contrast ratios (4.5:1 for normal text, 3:1 for large)
- Check for proper ARIA labels, roles, and states
- Verify focus management for modals, dropdowns, and dynamic content
- Check that images have meaningful alt text

## Performance Analysis
- Identify unnecessary re-renders (missing memo, useMemo, useCallback)
- Check for expensive computations that should be memoized
- Look for large bundle imports that could be code-split or lazy loaded
- Identify missing loading states that could cause layout shifts
- Check for unoptimized images or assets

## Responsiveness Review
- Verify the component works at mobile (320px), tablet (768px), and desktop (1024px+)
- Check for hardcoded widths or heights that break at different viewports
- Verify touch targets are at least 44x44px on mobile
- Check that text remains readable at all breakpoints

## Error Handling Assessment
- Verify loading states are handled and displayed to the user
- Check that error states are caught and displayed gracefully
- Verify empty/null data states are handled (empty lists, missing fields)
- Check for proper error boundaries around the component

## Output Format
For each category, provide:
- A score: PASS, NEEDS WORK, or FAIL
- Specific issues found with file paths and line numbers
- Concrete, actionable recommendations with code examples
```

### Pattern 3: The Documentation Skill

Documentation skills read code and produce structured documentation artifacts.

File: `.claude/commands/generate-api-docs.md`

```markdown
# Generate API Documentation

For the API module at: $ARGUMENTS

## Steps

1. **Discovery**
   - Read all route handler files in the specified module
   - Identify every endpoint (method, path, handler function)
   - Read associated middleware (auth, validation, rate limiting)

2. **Documentation Generation**
   For each endpoint, document:
   - HTTP method and path
   - Description of what it does
   - Authentication requirements
   - Request parameters (path, query, body) with types and validation rules
   - Request body schema with example JSON
   - Response schema with example JSON for success case
   - Error responses with status codes and example error bodies
   - Rate limiting information if applicable

3. **Output Format**
   Generate the documentation in OpenAPI 3.0 YAML format, suitable for
   Swagger UI rendering. Write the output to:
   `docs/api/{module-name}.yaml`

4. **Additionally**
   - Generate a human-readable Markdown version at `docs/api/{module-name}.md`
   - Include curl examples for each endpoint
   - Include a table of contents at the top

5. **Validation**
   - Verify the OpenAPI spec is valid by checking the YAML structure
   - Ensure all referenced schemas are defined
   - Check that example values match their declared types
```

### Pattern 4: The Refactoring Skill

Refactoring skills perform targeted, systematic code improvements.

File: `.claude/commands/refactor-extract.md`

```markdown
# Extract and Refactor

Analyze the file at $ARGUMENTS and perform targeted refactoring:

## Analysis Phase
1. Identify functions longer than 30 lines that could be broken down
2. Find duplicated code blocks (3+ lines repeated 2+ times)
3. Look for deeply nested conditionals (3+ levels) that could be flattened
4. Identify magic numbers or strings that should be named constants
5. Find any functions with more than 4 parameters that should use an options object

## Refactoring Phase
For each issue found:
1. Perform the refactoring
2. Ensure all existing tests still pass after each change
3. Add or update JSDoc comments on any new functions
4. Maintain the existing public API (no breaking changes to exports)

## Rules
- Make one refactoring at a time, verify tests pass, then proceed
- Never change behavior — only structure
- If a refactoring would require changing tests, explain why and get confirmation
- Preserve git blame by making minimal, focused changes

## Report
After all refactoring is complete, provide a summary:
- Number of functions extracted
- Lines of duplicated code eliminated
- Complexity improvements (nesting depth reduced, function length reduced)
- Any remaining issues that require manual attention
```

### Pattern 5: The Security Audit Skill

File: `.claude/commands/security-audit.md`

```markdown
# Security Audit

Perform a security audit of: $ARGUMENTS

If $ARGUMENTS is empty, audit the entire project.

## Check Categories

### Authentication & Authorization
- Verify all protected routes have proper auth middleware
- Check for authorization bypass vulnerabilities (IDOR, privilege escalation)
- Verify JWT/session token handling (expiry, refresh, revocation)
- Check password hashing (bcrypt/argon2 with proper cost factor)

### Input Validation & Injection
- Check all user inputs for proper validation and sanitization
- Look for SQL injection vulnerabilities (raw queries, string concatenation)
- Check for NoSQL injection in MongoDB queries
- Look for XSS vulnerabilities (unsanitized output in HTML/templates)
- Check for command injection in shell exec calls
- Verify file upload validation (type, size, content)

### Data Exposure
- Check for sensitive data in logs (passwords, tokens, PII)
- Verify API responses do not leak internal data (stack traces, DB schemas)
- Check for hardcoded secrets, API keys, or credentials in source code
- Verify .env files are in .gitignore
- Check that error messages do not reveal system internals

### Dependencies
- Check for known vulnerabilities: `npm audit` or equivalent
- Identify outdated dependencies with known CVEs
- Check for typosquatting risks in dependency names

### Configuration
- Verify CORS is properly configured (not wildcard in production)
- Check security headers (CSP, HSTS, X-Frame-Options, etc.)
- Verify HTTPS is enforced
- Check rate limiting on authentication endpoints

## Output
Produce a security report with:
- CRITICAL: Vulnerabilities that need immediate remediation
- HIGH: Significant risks that should be addressed soon
- MEDIUM: Issues that should be planned for remediation
- LOW: Minor improvements to security posture
- For each finding: description, location, impact, and recommended fix
```

### Pattern 6: The Onboarding Skill

File: `.claude/commands/onboard.md`

```markdown
# Project Onboarding Guide

Generate a comprehensive onboarding document for a new developer joining
this project.

## Analyze and Document

1. **Project Overview**
   - What does this project do? (Read README, package.json, CLAUDE.md)
   - What is the tech stack? (Languages, frameworks, databases, infrastructure)
   - What is the architecture pattern? (Monolith, microservices, serverless, etc.)

2. **Getting Started**
   - How to clone and set up the project locally
   - Required environment variables (from .env.example or similar)
   - Required external services (databases, APIs, message queues)
   - How to seed/migrate the database
   - How to start the development server

3. **Project Structure**
   - Map out the directory structure with explanations
   - Identify the key directories and what they contain
   - Explain the module/package organization

4. **Development Workflow**
   - How to run tests
   - How to run the linter
   - How to create a new branch and submit a PR
   - CI/CD pipeline overview
   - Deployment process

5. **Key Conventions**
   - Naming conventions
   - File organization patterns
   - Error handling patterns
   - Logging conventions
   - Testing conventions

6. **Architecture Decisions**
   - Key patterns used (repository pattern, service layer, etc.)
   - State management approach
   - API design conventions
   - Authentication/authorization approach

Write the onboarding guide to docs/ONBOARDING.md
```

---

## 7. Automating with Claude Code

Skills are powerful in interactive mode, but Claude Code truly shines when integrated into automated workflows. Using headless mode (`-p` flag), you can run Claude Code from shell scripts, CI/CD pipelines, git hooks, and cron jobs.

### Headless Mode Basics

The `-p` (print/prompt) flag runs Claude Code non-interactively. It accepts a prompt, executes it, and outputs the result:

```bash
# Basic headless usage
claude -p "explain what this project does"

# With output format control
claude -p "list all TODO comments in the codebase" --output-format text
claude -p "analyze the test coverage gaps" --output-format json

# Combining with skills (pass the skill content as prompt)
claude -p "/review" --output-format text
```

### Shell Script Integration

Wrap Claude Code in shell scripts for repeatable automated tasks.

**Example: Daily Code Review Script**

File: `scripts/daily-review.sh`

```bash
#!/bin/bash
# daily-review.sh — Run a comprehensive daily code review
# Usage: ./scripts/daily-review.sh

set -euo pipefail

REPORT_DIR="reports"
DATE=$(date +%Y-%m-%d)
REPORT_FILE="${REPORT_DIR}/code-review-${DATE}.md"

mkdir -p "$REPORT_DIR"

echo "Running daily code review for ${DATE}..."

# Review all changes from the last 24 hours
claude -p "Review all git commits from the last 24 hours (use: git log --since='24 hours ago').

For each commit:
1. Summarize what was changed
2. Identify any potential bugs or security issues
3. Note any code quality concerns

Provide an overall summary at the top with:
- Total commits reviewed
- Number of issues found by severity
- Recommended follow-up actions" --output-format text > "$REPORT_FILE"

echo "Review complete. Report written to ${REPORT_FILE}"
```

**Example: Pre-Commit Validation Script**

File: `scripts/pre-commit-check.sh`

```bash
#!/bin/bash
# pre-commit-check.sh — Validate staged changes before commit
# Usage: ./scripts/pre-commit-check.sh

set -euo pipefail

STAGED_DIFF=$(git diff --cached)

if [ -z "$STAGED_DIFF" ]; then
    echo "No staged changes to review."
    exit 0
fi

echo "Reviewing staged changes..."

REVIEW=$(claude -p "Review the following staged git diff for critical issues only.
Focus exclusively on:
- Bugs that will cause runtime errors
- Security vulnerabilities
- Hardcoded secrets or credentials
- Broken imports or missing dependencies

If there are CRITICAL issues, start your response with 'CRITICAL:' followed by the issues.
If the changes look safe, start your response with 'PASS:' followed by a brief summary.

Here is the diff:
${STAGED_DIFF}" --output-format text)

echo "$REVIEW"

# Block the commit if critical issues were found
if echo "$REVIEW" | grep -q "^CRITICAL:"; then
    echo ""
    echo "Commit blocked due to critical issues. Fix the issues above and try again."
    exit 1
fi

echo ""
echo "Review passed. Proceeding with commit."
exit 0
```

### CI/CD Integration

Claude Code can be integrated into your CI/CD pipeline to automate code review, documentation, and quality checks.

**Example: GitHub Actions — Automated PR Review**

File: `.github/workflows/claude-review.yml`

```yaml
name: Claude Code Review

on:
  pull_request:
    types: [opened, synchronize]

permissions:
  contents: read
  pull-requests: write

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Full history for accurate diffs

      - name: Install Claude Code
        run: npm install -g @anthropic-ai/claude-code

      - name: Run Claude Code review
        run: |
          REVIEW=$(claude -p "Review the changes in this pull request.

          The diff is:
          $(git diff origin/${{ github.base_ref }}...HEAD)

          Provide a structured review with:
          1. Summary of changes (2-3 sentences)
          2. Potential bugs or issues (if any)
          3. Security concerns (if any)
          4. Suggestions for improvement (if any)
          5. Overall assessment: APPROVE, REQUEST_CHANGES, or COMMENT

          Format as a clean Markdown comment suitable for a PR review." --output-format text)

          echo "$REVIEW" > review-comment.md
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}

      - name: Post review comment
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const review = fs.readFileSync('review-comment.md', 'utf8');
            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              body: review
            });
```

**Example: GitHub Actions — Documentation Generation**

File: `.github/workflows/claude-docs.yml`

```yaml
name: Generate API Docs

on:
  push:
    branches: [main]
    paths:
      - 'src/routes/**'
      - 'src/controllers/**'

jobs:
  generate-docs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install Claude Code
        run: npm install -g @anthropic-ai/claude-code

      - name: Generate documentation
        run: |
          claude -p "Read all API route handlers in src/routes/ and generate
          updated API documentation. Write the output to docs/api/README.md
          in Markdown format with endpoint descriptions, request/response
          schemas, and curl examples." --output-format text
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}

      - name: Commit and push docs
        run: |
          git config user.name "Claude Code Bot"
          git config user.email "claude-bot@example.com"
          git add docs/api/
          git diff --cached --quiet || git commit -m "docs: auto-update API documentation"
          git push
```

### Git Hook Integration

Use Claude Code in git hooks for automated quality checks at commit or push time.

**Example: Pre-Push Hook**

File: `.git/hooks/pre-push` (or configured via Husky/lefthook)

```bash
#!/bin/bash
# pre-push hook — Run a quick AI review before pushing

echo "Running pre-push review..."

# Get the commits being pushed
COMMITS=$(git log @{u}..HEAD --oneline 2>/dev/null)

if [ -z "$COMMITS" ]; then
    echo "No new commits to review."
    exit 0
fi

claude -p "Quick review of these commits being pushed:

${COMMITS}

For each commit, check the diff for:
1. Accidentally committed secrets or credentials
2. Debug/console.log statements left in
3. Commented-out code blocks
4. TODO/FIXME/HACK comments that should be addressed

If any of these are found, list them. Otherwise, confirm the push looks clean." --output-format text

# Always allow the push (this is informational only)
exit 0
```

### Cron Job Automation

Schedule recurring Claude Code tasks using cron.

**Example: Weekly Dependency Review**

```bash
# Add to crontab: crontab -e
# Run every Monday at 9:00 AM
0 9 * * 1 cd /path/to/project && /usr/local/bin/claude -p "Run a dependency health check:
1. Run 'npm audit' and summarize the findings
2. Check for outdated packages with 'npm outdated'
3. Identify any dependencies that have been deprecated
4. Recommend which packages should be updated and in what priority order
Write the report to reports/dependency-review-\$(date +\%Y-\%W).md" --output-format text
```

**Example: Daily Test Health Check**

```bash
# Run every day at 6:00 AM
0 6 * * * cd /path/to/project && /usr/local/bin/claude -p "Run the full test suite and provide a health report:
1. Run all tests and capture results
2. Identify any flaky tests (tests that sometimes pass, sometimes fail)
3. Report test coverage metrics
4. Identify the slowest tests (top 10)
5. Write the report to reports/test-health-\$(date +\%Y-\%m-\%d).md" --output-format text
```

### Piping and Composition

Claude Code works well with Unix pipes and composition:

```bash
# Pipe log files for analysis
cat /var/log/app/error.log | claude -p "Analyze these error logs. Group by error type, identify the most frequent errors, and suggest fixes."

# Pipe test output for analysis
npm test 2>&1 | claude -p "Analyze this test output. Summarize what passed, what failed, and suggest fixes for failures."

# Pipe git log for release notes
git log v2.3.0..HEAD --oneline | claude -p "Generate release notes from these commits. Categorize as Features, Bug Fixes, and Maintenance. Write in a user-friendly tone."

# Chain Claude Code with other tools
claude -p "List all deprecated API endpoints in this project" --output-format json | jq '.endpoints[]' > deprecated-endpoints.json
```

---

## 8. Building a Skills Library

As you create more skills, organization becomes important. A well-structured skills library makes your team more productive and ensures consistency.

### Organizing Skills by Category

For larger teams, organize skills into logical categories using descriptive naming prefixes:

```
.claude/
└── commands/
    ├── review.md              # Code review
    ├── review-security.md     # Security-focused review
    ├── review-performance.md  # Performance-focused review
    │
    ├── create-component.md    # Generate React component
    ├── create-endpoint.md     # Generate API endpoint
    ├── create-migration.md    # Generate DB migration
    ├── create-test.md         # Generate test file
    │
    ├── deploy-staging.md      # Deploy to staging
    ├── deploy-production.md   # Deploy to production
    ├── deploy-rollback.md     # Rollback deployment
    │
    ├── docs-api.md            # Generate API docs
    ├── docs-component.md      # Generate component docs
    ├── docs-onboard.md        # Generate onboarding guide
    │
    ├── analyze-bundle.md      # Bundle size analysis
    ├── analyze-performance.md # Performance analysis
    ├── analyze-accessibility.md # Accessibility audit
    │
    └── fix-tests.md           # Fix failing tests
```

This prefix-based approach gives you natural grouping while keeping the flat directory structure that Claude Code requires. When you type `/review-` in Claude Code, you will see all review-related skills suggested.

### Version Controlling Your Skills

Skills should be treated as **first-class project artifacts** — version controlled, reviewed, and maintained just like your source code.

```bash
# Add to your project's .claude/commands directory
git add .claude/commands/

# Commit with a descriptive message
git commit -m "Add team code review and deployment skills"

# Skills are now shared with every team member who pulls
git push
```

**Best practices for version-controlled skills:**

1. **Review skill changes in PRs** — just like code changes, skill changes should be reviewed by the team
2. **Write clear skill descriptions** — include a comment block at the top of each skill explaining what it does and how to use it
3. **Test skills before committing** — run the skill yourself to make sure it produces good results
4. **Changelog for skills** — document significant skill changes so the team knows about new or modified workflows

### Sharing Skills Across Teams

If your organization has multiple projects that share conventions, you can maintain a **shared skills repository**:

```bash
# Option 1: Git submodule
git submodule add https://github.com/your-org/shared-claude-skills .claude/commands/shared

# Option 2: Copy during setup
# In your project setup script:
cp -r /path/to/shared-skills/*.md .claude/commands/

# Option 3: Symlink from a central location
ln -s /path/to/shared-skills/review.md .claude/commands/review.md
```

### Anatomy of a Well-Written Skill

The best skills share these characteristics:

```markdown
# [Skill Name]
# Description: One-line summary of what this skill does
# Usage: /command-name [arguments description]
# Example: /command-name some-argument
# Author: Team/person who created it
# Last updated: 2025-01-15

[Clear statement of the task to perform, referencing $ARGUMENTS if applicable]

## Context
[Any background information Claude needs to understand the task]

## Steps
[Numbered steps to follow, in order]
1. First step with specific details
2. Second step with specific details
3. ...

## Rules / Constraints
[Important rules to follow]
- Rule 1
- Rule 2

## Output Format
[How results should be formatted and where they should be written]

## Error Handling
[What to do if something goes wrong]
- If X fails, do Y
- If Z is missing, ask the user for it
```

### Community Skills and Resources

The Claude Code community actively shares skills and patterns:

- **GitHub repositories** with curated skill collections
- **Team wikis** documenting effective skill patterns
- **Blog posts** sharing specialized skills for specific frameworks or workflows
- **Internal knowledge bases** where teams document their most effective skills

When evaluating community skills, always:

1. **Read the skill file before using it** — understand what it will instruct Claude to do
2. **Adapt to your project** — community skills are templates; customize them to match your conventions
3. **Test in a safe environment first** — run the skill on a branch to verify it behaves as expected
4. **Keep security in mind** — ensure the skill does not instruct Claude to expose sensitive data or run destructive commands without checks

---

## Practical Exercises

### Exercise 1: Create a Code Review Skill

**Objective:** Build a code review skill tailored to your project's specific standards.

**Instructions:**

1. Create the directory structure:
   ```bash
   mkdir -p .claude/commands
   ```

2. Create `.claude/commands/review.md` with review criteria that match your team's standards. Include:
   - Your project's specific code quality rules
   - Security checks relevant to your tech stack (SQL injection for backend, XSS for frontend, etc.)
   - Performance concerns specific to your framework
   - Testing requirements your team enforces
   - The output format you prefer (grouped by severity, with file references)

3. Test the skill:
   - Make a few intentional code changes (introduce a bug, leave a `console.log`, add a hardcoded string)
   - Stage the changes: `git add .`
   - Run: `/review`
   - Verify Claude catches the intentional issues

4. Iterate on the prompt:
   - Was the review too verbose or too brief?
   - Did it catch the intentional issues?
   - Adjust the skill file and test again

**Success criteria:** The skill consistently produces reviews that match the quality and format your team expects in human-written code reviews.

### Exercise 2: Build a Component Generator Skill

**Objective:** Create a skill that scaffolds new components following your project's exact conventions.

**Instructions:**

1. Audit your existing components:
   - What files does each component have? (code, tests, stories, styles, etc.)
   - What patterns do they follow? (named exports, prop interfaces, CSS modules, etc.)
   - What boilerplate is repeated in every component?

2. Create `.claude/commands/create-component.md` that:
   - Accepts the component name as `$ARGUMENTS`
   - Creates all required files in the correct locations
   - Follows your project's exact naming and export conventions
   - Includes meaningful starter test cases (not just "renders without crashing")
   - Integrates with your existing component index/barrel exports

3. Test the skill:
   ```bash
   > /create-component TestButton
   ```
   - Verify all files are created in the right locations
   - Verify the code follows your conventions
   - Run tests: `npm test` — they should pass
   - Run the linter: `npm run lint` — it should pass

4. Test with edge cases:
   ```bash
   > /create-component data-table
   > /create-component UserProfileCard
   ```
   - Does it handle different naming formats correctly?

**Success criteria:** Running the skill produces a component that is indistinguishable from one created manually by a team member following your conventions.

### Exercise 3: Create a Deployment Workflow Skill

**Objective:** Encode your deployment process into a repeatable, automated skill.

**Instructions:**

1. Document your current deployment process:
   - What pre-deployment checks must pass? (tests, lint, build, type check)
   - What commands perform the actual deployment?
   - What post-deployment verification do you perform?
   - What rollback steps exist if something goes wrong?

2. Create `.claude/commands/deploy.md` that:
   - Accepts the target environment as `$ARGUMENTS` (staging, production, etc.)
   - Runs all pre-deployment quality checks
   - Stops immediately if any check fails (with clear error reporting)
   - Executes the deployment to the specified environment
   - Runs post-deployment verification
   - Provides a deployment summary with all relevant details
   - Includes rollback instructions if post-deployment checks fail

3. Test the skill against your staging environment:
   ```bash
   > /deploy staging
   ```
   - Verify it runs checks in the correct order
   - Verify it stops on failure
   - Verify the deployment summary is accurate

4. Create a companion rollback skill at `.claude/commands/rollback.md` for emergency use.

**Success criteria:** The deployment skill covers every step of your actual deployment process, and a new team member could deploy safely by running this single command.

### Exercise 4: Build a Test Coverage Analysis Skill

**Objective:** Create a skill that identifies gaps in test coverage and generates tests to fill them.

**Instructions:**

1. Create `.claude/commands/test-coverage.md` that:
   - Runs your test suite with coverage reporting enabled
   - Analyzes the coverage report to identify:
     - Files with less than 80% line coverage
     - Functions/branches that have zero coverage
     - Recently changed files that lack corresponding test updates
   - For each gap, generates a prioritized list:
     - CRITICAL: Business logic with zero coverage
     - HIGH: Utility functions and shared modules below 80%
     - MEDIUM: Edge cases and error paths not covered
     - LOW: Simple getters/setters or configuration files

2. Create a companion skill `.claude/commands/generate-tests.md` that:
   - Accepts a file path as `$ARGUMENTS`
   - Reads the source file and its existing tests (if any)
   - Generates additional test cases to improve coverage
   - Focuses on meaningful behavior tests (not just line coverage)
   - Runs the new tests to verify they pass

3. Test the workflow:
   ```bash
   > /test-coverage
   # Review the coverage analysis report

   > /generate-tests src/services/billing.ts
   # Generate new tests for an under-tested file
   ```

4. Verify the generated tests:
   - Do they test meaningful behavior?
   - Do they cover the gaps identified in the coverage report?
   - Are they maintainable (not brittle or over-mocked)?

**Success criteria:** The skill pair identifies real coverage gaps and generates tests that meaningfully improve coverage without introducing brittle or trivial tests.

---

## Key Takeaways

1. **Skills are custom slash commands** stored as Markdown files in `.claude/commands/`. They encode reusable workflows, checklists, and generation templates into single commands you can invoke at any time.

2. **The `$ARGUMENTS` variable** makes skills dynamic. It captures user input after the slash command and injects it into the prompt, enabling skills like `/create-component UserProfile` or `/deploy staging`.

3. **Project-level skills** (`.claude/commands/`) are shared with the team via version control and encode project-specific conventions. **User-level skills** (`~/.claude/commands/`) are personal and available across all projects.

4. **Advanced skill patterns** — workflows, analyzers, generators, and documentation skills — can handle complex, multi-step processes with conditional logic and structured output.

5. **Headless mode** (`claude -p`) unlocks automation. Use it in shell scripts, CI/CD pipelines, git hooks, and cron jobs to run Claude Code without interactive input.

6. **CI/CD integration** enables automated code review on every PR, documentation generation on merge, and quality checks in your deployment pipeline.

7. **A well-organized skills library** with consistent naming, clear documentation, and version control becomes a powerful team asset that standardizes and accelerates development workflows.

8. **Skills compound over time.** Each skill you create saves time on every future invocation. A team with 20 well-crafted skills has effectively automated 20 recurring workflows.

---

## Next Module

**[Module 8: Hooks & Workflows >>>](../module-08-hooks-workflows/README.md)**

In the next module, you will learn about Claude Code's hooks system — event-driven automations that trigger before, during, or after Claude Code actions. While skills are commands you invoke explicitly, hooks run automatically in response to events, enabling even deeper workflow automation.

---

<sub>**The Complete Claude Code Course** | Module 7 of 10 | Skills & Automation</sub>
