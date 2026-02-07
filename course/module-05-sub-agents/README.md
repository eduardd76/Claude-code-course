# Module 5: Sub-agents & Multi-Agent Workflows

> **Course**: The Complete Claude Code Course | **Module 5 of 10**
> **Prerequisites**: [Module 4 — Advanced Prompting & Agentic Coding](../module-04-advanced-prompting/README.md)
> **Estimated Time**: 90-120 minutes

---

## Learning Objectives

By the end of this module, you will be able to:

- **Understand** Claude Code's sub-agent architecture and how child agents are spawned, managed, and coordinated
- **Identify** the different sub-agent types and know when to use each one
- **Design** multi-agent workflows using proven orchestration patterns such as fan-out/fan-in, pipeline, specialist delegation, and supervisor
- **Parallelize** complex tasks across multiple agents for faster, higher-quality results
- **Build** custom agent systems using the Claude Agent SDK
- **Apply** best practices for prompt design, context management, and result synthesis in multi-agent setups

---

## Table of Contents

1. [What Are Sub-agents?](#1-what-are-sub-agents)
2. [The Task Tool — Spawning Sub-agents](#2-the-task-tool--spawning-sub-agents)
3. [Sub-agent Types and When to Use Each](#3-sub-agent-types-and-when-to-use-each)
4. [Multi-Agent Workflow Patterns](#4-multi-agent-workflow-patterns)
5. [The Claude Agent SDK](#5-the-claude-agent-sdk)
6. [Practical Multi-Agent Examples](#6-practical-multi-agent-examples)
7. [Best Practices for Sub-agents](#7-best-practices-for-sub-agents)
8. [Limitations and Considerations](#8-limitations-and-considerations)
9. [Exercises](#9-exercises)
10. [Key Takeaways](#10-key-takeaways)
11. [Next Module](#11-next-module)

---

## 1. What Are Sub-agents?

### The Core Concept

Sub-agents are **child instances of Claude Code** spawned by the main (parent) agent during a conversation. Each sub-agent is a fully functional Claude Code instance that runs independently with its own context window, tool access, and execution environment. The parent agent delegates a specific task to the sub-agent, the sub-agent works autonomously to complete it, and then the result is returned to the parent.

Think of it like a **tech lead delegating work to team members**:

```
You (the user)
  └── Claude Code (main agent / "tech lead")
        ├── Sub-agent 1 ("frontend developer") — working on UI components
        ├── Sub-agent 2 ("backend developer") — working on API endpoints
        ├── Sub-agent 3 ("QA engineer") — writing and running tests
        └── Sub-agent 4 ("DevOps") — updating build configuration
```

The tech lead (main agent) understands the big picture, breaks the work down into focused tasks, assigns them to specialists (sub-agents), and then synthesizes the results into a coherent outcome.

### Why Sub-agents Matter

Without sub-agents, Claude Code handles everything in a single, linear conversation thread. This works fine for simple tasks, but it has limitations:

| Challenge | Without Sub-agents | With Sub-agents |
|-----------|-------------------|-----------------|
| Large codebase search | Sequential file-by-file search | Parallel search across multiple directories |
| Complex feature implementation | One long, context-heavy conversation | Divide and conquer with focused agents |
| Context window pressure | Everything competes for the same context | Each agent has its own fresh context |
| Task specialization | One generalist does everything | Specialized agents for specific tasks |
| Execution speed | Sequential steps | Parallel execution |

### How Sub-agents Work Internally

When Claude Code spawns a sub-agent, the following happens:

1. **The parent agent identifies a task** that can be delegated — such as searching a directory, analyzing a file, or implementing a component.
2. **The parent calls the Task tool** with a prompt describing the task, and optionally specifies which tools the sub-agent can access.
3. **A new Claude Code instance is created** with its own context window. It receives only the prompt from the parent — it does NOT inherit the parent's full conversation history.
4. **The sub-agent executes autonomously**, using tools like Read, Grep, Glob, Bash, Edit, and Write to accomplish its task.
5. **The sub-agent returns its result** to the parent agent as text output.
6. **The parent agent receives the result** and incorporates it into its own reasoning and response to the user.

```
┌─────────────────────────────────────────────────┐
│  Parent Agent (Main Claude Code Instance)       │
│                                                 │
│  1. Receives user request                       │
│  2. Analyzes and breaks into sub-tasks          │
│  3. Spawns sub-agents via Task tool             │
│  4. Collects results from sub-agents            │
│  5. Synthesizes final response                  │
│                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │Sub-agent │ │Sub-agent │ │Sub-agent │        │
│  │   1      │ │   2      │ │   3      │        │
│  │          │ │          │ │          │        │
│  │ Own ctx  │ │ Own ctx  │ │ Own ctx  │        │
│  │ Own tools│ │ Own tools│ │ Own tools│        │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘        │
│       │             │             │              │
│       ▼             ▼             ▼              │
│    Result 1      Result 2      Result 3         │
│                                                 │
│  6. Returns synthesized answer to user          │
└─────────────────────────────────────────────────┘
```

### Available Sub-agent Types

Claude Code provides several specialized sub-agent types, each optimized for different workloads:

| Sub-agent Type | Optimized For | Typical Tools | Speed |
|---------------|---------------|---------------|-------|
| **Explore** | Codebase exploration, file/code search | Glob, Grep, Read | Fast |
| **Plan** | Architecture planning, strategy | Read, Glob, Grep | Medium |
| **Bash** | Command execution, builds, git operations | Bash | Variable |
| **General-purpose** | Complex multi-step research and implementation | All tools | Slower |

We will explore each type in detail in [Section 3](#3-sub-agent-types-and-when-to-use-each).

---

## 2. The Task Tool — Spawning Sub-agents

### What Is the Task Tool?

The **Task tool** is Claude Code's internal mechanism for spawning sub-agents. When the main agent determines that a piece of work should be delegated, it invokes the Task tool with a description of what needs to be done. The Task tool creates a new Claude instance, runs it to completion, and returns the output.

You do not call the Task tool directly as a user. Instead, Claude Code decides when to use it based on the complexity of your request. However, understanding how it works helps you write prompts that encourage effective sub-agent usage.

### How the Task Tool Works

```
User: "Find all API endpoints in this project and check if they have proper
       error handling and authentication middleware."

Claude Code (main agent) thinks:
  "This is a multi-part task. I should:
   1. Find all API endpoints (good candidate for an Explore sub-agent)
   2. Check error handling for each (can be parallelized)
   3. Check authentication middleware (can be parallelized)
   Let me spawn sub-agents for these tasks."

Claude Code calls Task tool:
  ┌─────────────────────────────────────────────────────────┐
  │ Task(prompt="Search the project for all files that      │
  │   define API route handlers. Look in src/routes/,       │
  │   src/api/, and src/controllers/. Return a list of      │
  │   every endpoint with its HTTP method, path, file       │
  │   location, and line number.")                          │
  │                                                         │
  │ → Sub-agent 1 (Explore): Searches codebase              │
  │ → Returns: List of 47 API endpoints                     │
  └─────────────────────────────────────────────────────────┘

  ┌─────────────────────────────────────────────────────────┐
  │ Task(prompt="For each of these API endpoints: [list],   │
  │   check whether the route handler includes proper       │
  │   error handling with try/catch blocks and appropriate  │
  │   error response codes.")                               │
  │                                                         │
  │ → Sub-agent 2: Analyzes error handling                  │
  │ → Returns: 12 endpoints missing proper error handling   │
  └─────────────────────────────────────────────────────────┘

  ┌─────────────────────────────────────────────────────────┐
  │ Task(prompt="For each of these API endpoints: [list],   │
  │   check whether authentication middleware is applied.   │
  │   Look for patterns like requireAuth, isAuthenticated,  │
  │   or JWT verification.")                                │
  │                                                         │
  │ → Sub-agent 3: Checks authentication                   │
  │ → Returns: 8 endpoints missing auth middleware          │
  └─────────────────────────────────────────────────────────┘

Claude Code synthesizes all three results into a comprehensive report.
```

### What Gets Passed to a Sub-agent

Each sub-agent receives:

1. **A task prompt** — A natural language description of what to do. This is the most important input and should be clear, specific, and self-contained.
2. **Tool access** — The set of tools the sub-agent is allowed to use (e.g., Read, Grep, Glob, Bash, Edit).
3. **Working directory** — The sub-agent inherits the same working directory as the parent.

Each sub-agent does **NOT** receive:

- The parent's full conversation history
- Results from other sub-agents (unless explicitly included in the prompt)
- The user's original message (unless the parent includes it in the task prompt)

This isolation is intentional. It keeps each sub-agent focused and prevents context window bloat.

### Encouraging Sub-agent Usage in Your Prompts

While you cannot force Claude Code to use sub-agents, you can write prompts that naturally encourage parallelization:

**Prompts that encourage sub-agent usage:**

```
"Search the entire codebase for security vulnerabilities. Check for:
 XSS vulnerabilities, SQL injection, hardcoded secrets, and insecure
 dependencies. Report findings for each category separately."
```

```
"Implement the user profile feature. This requires: a database migration,
 REST API endpoints, React components, and integration tests."
```

```
"Audit this codebase across multiple dimensions: code quality, test
 coverage, performance bottlenecks, and security issues."
```

**Why these work**: Each prompt contains multiple clearly separable sub-tasks. The main agent recognizes these as independent work items and can delegate each to a sub-agent.

**Prompts that are less likely to use sub-agents:**

```
"Fix the bug on line 42 of app.js"
```

```
"What does this function do?"
```

**Why**: These are simple, focused tasks that a single agent can handle efficiently without delegation.

---

## 3. Sub-agent Types and When to Use Each

### Explore Agent

The **Explore agent** is a lightweight, fast sub-agent optimized for codebase exploration. It has access to search and read tools but cannot modify files or run commands.

**Tools available**: Glob, Grep, Read

**Best for**:
- Finding files matching specific patterns
- Searching for code patterns, function definitions, or variable usage
- Understanding project structure and architecture
- Answering questions like "Where is X defined?" or "What files import Y?"

**Example tasks for Explore agents**:

```
"Find all React components that use the useAuth hook. Return the file
 path, component name, and how the hook is used in each."

"Search for all database query functions in the project. Look for
 patterns like db.query, prisma., knex., or sequelize."

"Map out the project's directory structure and identify the main
 architectural patterns used (MVC, service layer, etc.)"

"Find all TODO and FIXME comments in the codebase and categorize
 them by severity and component."
```

**When NOT to use Explore agents**:
- When you need to modify files (use a general-purpose agent instead)
- When you need to run commands like tests or builds (use a Bash agent)
- When the task requires multi-step reasoning across many files (use a general-purpose agent)

### Plan Agent

The **Plan agent** specializes in thinking through problems, designing solutions, and creating implementation plans. It can read code to understand the current state but focuses on producing plans rather than making changes.

**Tools available**: Read, Glob, Grep

**Best for**:
- Creating implementation plans for new features
- Designing database schemas and API contracts
- Planning refactoring strategies
- Analyzing trade-offs between different approaches
- Creating migration roadmaps

**Example tasks for Plan agents**:

```
"Analyze the current authentication system and create a detailed plan
 for migrating from session-based auth to JWT-based auth. Include
 all files that need to change, the order of changes, and potential
 risks."

"Design the database schema for a new e-commerce module. Consider
 the existing User and Product models and plan how Orders, Cart,
 and Payment tables should relate to them."

"Review the current monolithic API structure and create a plan for
 splitting it into microservices. Identify service boundaries,
 shared dependencies, and a phased migration approach."
```

**When NOT to use Plan agents**:
- When you need to actually implement changes (use a general-purpose agent)
- When you need quick factual answers about the code (use an Explore agent)

### Bash Agent

The **Bash agent** is specialized for running shell commands. It is used for build tasks, test execution, git operations, package management, and any other command-line work.

**Tools available**: Bash

**Best for**:
- Running test suites
- Executing build commands
- Git operations (status, diff, log, commit)
- Package installation and management
- Running linters and formatters
- Checking system state (ports, processes, disk usage)

**Example tasks for Bash agents**:

```
"Run the full test suite with npm test and report which tests pass
 and which fail. Include the error output for any failures."

"Check the git log for the last 20 commits and summarize what
 areas of the codebase have changed most recently."

"Run the TypeScript compiler in strict mode and report all type
 errors, grouped by file."

"Install the project dependencies, run the build, and verify that
 the build output is generated correctly in the dist/ directory."
```

**When NOT to use Bash agents**:
- When you need to read or analyze code (use an Explore agent)
- When you need to edit files with precision (use a general-purpose agent)

### General-Purpose Agent

The **general-purpose agent** has access to all tools and can handle complex, multi-step tasks that require both reading and writing, or that span multiple concerns.

**Tools available**: All tools (Read, Write, Edit, Glob, Grep, Bash, etc.)

**Best for**:
- Complex investigations that require reading many files and cross-referencing
- Implementation tasks that involve creating or modifying multiple files
- Tasks that combine research, planning, and execution
- Any task that does not fit neatly into the other categories

**Example tasks for general-purpose agents**:

```
"Implement the user profile API endpoint. Create the route handler
 in src/routes/profile.js, add the database query in src/models/user.js,
 and write a test in tests/profile.test.js."

"Investigate why the dashboard page loads slowly. Check the component
 render cycle, the API calls being made, the data transformations,
 and suggest specific optimizations with code changes."

"Refactor the error handling across all API routes to use a
 centralized error handler middleware. Update each route file
 and create the middleware."
```

### Quick Reference: Choosing the Right Sub-agent

```
                    ┌─────────────────────┐
                    │   What do you need?  │
                    └─────────┬───────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
        Find / Search    Run Commands     Think / Plan
              │               │               │
              ▼               ▼               ▼
        ┌──────────┐   ┌──────────┐   ┌──────────┐
        │ Explore  │   │   Bash   │   │   Plan   │
        │  Agent   │   │  Agent   │   │  Agent   │
        └──────────┘   └──────────┘   └──────────┘

                    Need to do multiple
                    things or modify code?
                              │
                              ▼
                    ┌──────────────────┐
                    │ General-Purpose  │
                    │     Agent        │
                    └──────────────────┘
```

---

## 4. Multi-Agent Workflow Patterns

When Claude Code uses sub-agents, it typically follows one of several well-established orchestration patterns. Understanding these patterns helps you design prompts that lead to efficient, well-structured agent workflows.

### Pattern 1: Fan-Out / Fan-In

**Fan-Out / Fan-In** is the most common pattern. The main agent identifies multiple independent sub-tasks, spawns sub-agents in parallel (fan-out), waits for all results, and then combines them into a unified output (fan-in).

```
                    ┌──────────────┐
                    │  Main Agent  │
                    │  (Fan-Out)   │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Agent A  │ │ Agent B  │ │ Agent C  │
        │ (XSS)   │ │ (SQLi)   │ │ (Auth)   │
        └────┬─────┘ └────┬─────┘ └────┬─────┘
             │             │             │
             ▼             ▼             ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │Result A  │ │Result B  │ │Result C  │
        └────┬─────┘ └────┬─────┘ └────┬─────┘
             │             │             │
             └─────────────┼─────────────┘
                           │
                    ┌──────▼───────┐
                    │  Main Agent  │
                    │  (Fan-In)    │
                    │  Synthesize  │
                    └──────────────┘
```

**When to use**: When a task can be decomposed into independent sub-tasks that do not depend on each other.

**Real-world example — Security audit**:

```
User: "Search for all security vulnerabilities in this project."

Main Agent decomposes into:
├── Sub-agent A: "Search for XSS vulnerabilities — look for unsanitized
│                 user input rendered in HTML, innerHTML usage, and
│                 missing output encoding."
├── Sub-agent B: "Search for SQL injection — look for string
│                 concatenation in database queries, missing
│                 parameterized queries, and raw SQL usage."
├── Sub-agent C: "Search for authentication issues — look for missing
│                 auth middleware, hardcoded credentials, and insecure
│                 session configuration."
└── Sub-agent D: "Search for dependency vulnerabilities — check
                  package.json for known vulnerable packages and
                  outdated dependencies."

Main Agent collects all results and produces a unified security report
with findings prioritized by severity.
```

**Advantages**:
- Fastest pattern — all sub-agents work simultaneously
- Each agent has a focused scope, reducing errors
- Scales well with more sub-tasks

**Disadvantages**:
- Sub-agents cannot share findings with each other
- Requires the parent to do meaningful synthesis
- Not suitable when tasks depend on each other

---

### Pattern 2: Pipeline (Sequential Chain)

In the **Pipeline** pattern, sub-agents run sequentially, with each agent building on the output of the previous one. The parent agent passes the result of one sub-agent as input context to the next.

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Plan    │───▶│  Code    │───▶│  Test    │───▶│  Review  │
│  Agent   │    │  Agent   │    │  Agent   │    │  Agent   │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
     │               │               │               │
     ▼               ▼               ▼               ▼
  Design          Implement       Run Tests      Code Review
  Document        Code            Fix Failures    Final Polish
```

**When to use**: When each step depends on the output of the previous step, forming a natural workflow chain.

**Real-world example — Feature implementation pipeline**:

```
User: "Implement a password reset feature with email verification."

Pipeline:
Step 1 — Plan Agent:
  Input: "Design the password reset feature. Define the database
          changes, API endpoints, email templates, and UI flow."
  Output: Detailed implementation plan

Step 2 — Code Agent (General-Purpose):
  Input: "Using this plan: [Step 1 output], implement the backend
          code — database migration, API routes, email service
          integration."
  Output: Implemented backend code

Step 3 — Code Agent (General-Purpose):
  Input: "The backend is implemented. Now create the frontend
          components for password reset — the request form, email
          sent confirmation, and new password form. The API
          endpoints are: [from Step 2 output]."
  Output: Implemented frontend code

Step 4 — Test Agent (Bash):
  Input: "Run the test suite to verify the password reset feature.
          Execute: npm test -- --grep 'password reset'"
  Output: Test results

Step 5 — Review Agent (General-Purpose):
  Input: "Review the implementation for security issues. The files
          changed are: [list from Steps 2-3]. Check for: rate
          limiting, token expiration, secure token generation,
          and input validation."
  Output: Security review findings
```

**Advantages**:
- Natural workflow that mirrors how humans work
- Each stage has full context from the previous stage
- Quality gates between stages (e.g., tests must pass before review)

**Disadvantages**:
- Slower than parallel execution — strictly sequential
- A failure in an early stage blocks all subsequent stages
- Context must be explicitly passed between stages

---

### Pattern 3: Specialist Delegation

In the **Specialist Delegation** pattern, different sub-agents are treated as domain experts. The parent agent routes tasks to the appropriate specialist based on the nature of the work.

```
                    ┌──────────────────┐
                    │    Main Agent    │
                    │   (Dispatcher)   │
                    └───────┬──────────┘
                            │
           ┌────────────────┼────────────────┐
           │                │                │
           ▼                ▼                ▼
    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
    │  Frontend   │  │  Backend    │  │  Database   │
    │  Specialist │  │  Specialist │  │  Specialist │
    │             │  │             │  │             │
    │ React/CSS/  │  │ Node/API/  │  │ SQL/Schema/ │
    │ Components  │  │ Services    │  │ Migrations  │
    └─────────────┘  └─────────────┘  └─────────────┘
```

**When to use**: When a project spans multiple domains or technology stacks, and each domain benefits from a focused agent with specialized context.

**Real-world example — Full-stack bug fix**:

```
User: "The user dashboard is showing stale data after profile updates."

Main Agent analyzes the bug and identifies three areas to investigate:

Frontend Specialist:
  "Investigate the React dashboard component. Check if the component
   re-fetches data after a profile update, if there are stale cache
   issues with React Query/SWR, and if the state management correctly
   invalidates the user data cache."

Backend Specialist:
  "Investigate the profile update API endpoint. Check if the response
   includes the updated data, if there are caching headers that might
   cause stale data (ETags, Cache-Control), and if the WebSocket
   notification is sent after updates."

Database Specialist:
  "Check the database layer for the profile update. Verify the UPDATE
   query returns the updated row, check if there are any read replicas
   with replication lag, and verify the connection pool is not serving
   stale connections."

Main Agent synthesizes findings:
  "The issue is in the frontend: React Query's cache is not being
   invalidated after the mutation. Here's the fix: [code]"
```

**Advantages**:
- Each agent can be deeply focused on its domain
- Prompts can include domain-specific terminology and conventions
- Mimics real team structures

**Disadvantages**:
- Requires the parent agent to correctly classify which domain a task belongs to
- Cross-domain issues may be missed if the parent does not connect findings

---

### Pattern 4: Supervisor (Monitor and Redirect)

In the **Supervisor** pattern, the main agent acts as an active manager. It spawns sub-agents, monitors their progress and results, and provides corrections, additional context, or follow-up tasks based on what the sub-agents find.

```
         ┌──────────────────────────────────┐
         │         Supervisor Agent         │
         │  (monitors, corrects, redirects) │
         └──────────┬───────────────────────┘
                    │
                    ▼
              ┌──────────┐     "Found 3 files but
              │ Agent A  │      missed the utils/"
              └────┬─────┘
                   │
                   ▼
         ┌─────────────────┐
         │ Supervisor says: │
         │ "Also check the  │
         │  utils/ directory"│
         └────────┬────────┘
                  │
                  ▼
            ┌──────────┐
            │ Agent A' │    (follow-up sub-agent)
            │ (retry)  │
            └──────────┘
```

**When to use**: When tasks are exploratory and the parent may need to adjust course based on intermediate results. Also useful for quality assurance workflows where results need validation.

**Real-world example — Debugging a complex issue**:

```
User: "Our API response times increased by 300% after the last deploy."

Supervisor Agent:

Round 1 — Investigate:
  Spawns Agent A: "Check the git diff between the last two deploys.
                   Identify all changed files."
  → Agent A returns: 23 files changed, including database queries,
    middleware, and configuration.

Round 2 — Focus on suspects:
  Spawns Agent B: "The database query changes are the most likely
                   cause. Analyze these specific files: [list].
                   Look for missing indexes, N+1 queries, or
                   removed query optimizations."
  → Agent B returns: "Found an N+1 query in the orders endpoint.
    The JOIN was replaced with separate queries in a loop."

Round 3 — Verify and fix:
  Spawns Agent C: "Confirm that the N+1 query in src/routes/orders.js
                   is the bottleneck. Restore the JOIN query and
                   verify it produces correct results."
  → Agent C returns: Fixed code with restored JOIN query.

Round 4 — Validate:
  Spawns Agent D: "Run the orders endpoint tests and check for
                   performance regression: npm test -- orders"
  → Agent D returns: All tests pass.
```

**Advantages**:
- Adaptive — can change direction based on findings
- Higher quality — results are validated iteratively
- Closest to how a human expert would investigate

**Disadvantages**:
- Slowest pattern — sequential with review steps
- Highest token usage — the supervisor must process all intermediate results
- Most complex orchestration logic

---

### Combining Patterns

In practice, Claude Code often combines patterns. A typical complex workflow might look like:

```
User: "Implement a notification system for our app."

1. Plan Agent (Pipeline start)
   → Produces implementation plan

2. Fan-Out (parallel implementation based on plan):
   ├── Agent A: Database schema and migration
   ├── Agent B: Backend notification service
   ├── Agent C: WebSocket integration
   └── Agent D: Frontend notification components

3. Supervisor reviews results from step 2:
   → "Agent C's WebSocket implementation doesn't match the event
      schema from Agent B. Fix the event types."
   → Spawns follow-up agent to fix the mismatch

4. Bash Agent (Pipeline end):
   → Runs all tests to verify the feature works end-to-end
```

---

## 5. The Claude Agent SDK

### Overview

The **Claude Agent SDK** (also known as `claude-code-sdk`) allows developers to build custom agent systems that leverage Claude Code's capabilities programmatically. Instead of interacting with Claude Code through the CLI, you can create purpose-built agent applications with custom tools, specialized prompts, and orchestration logic.

### Installation

```bash
# Python SDK
pip install claude-code-sdk

# Node.js / TypeScript SDK
npm install @anthropic-ai/claude-code-sdk
```

### Basic Usage — Python

```python
from claude_code_sdk import ClaudeCode, AgentConfig

# Create a basic agent
agent = ClaudeCode(
    model="sonnet",
    system_prompt="You are a helpful coding assistant.",
    max_turns=10
)

# Run a single task
result = agent.run("Explain the main function in src/index.ts")
print(result.output)
```

### Basic Usage — TypeScript

```typescript
import { ClaudeCode, AgentConfig } from "@anthropic-ai/claude-code-sdk";

// Create a basic agent
const agent = new ClaudeCode({
  model: "sonnet",
  systemPrompt: "You are a helpful coding assistant.",
  maxTurns: 10,
});

// Run a single task
const result = await agent.run("Explain the main function in src/index.ts");
console.log(result.output);
```

### Building a Specialized Code Review Agent

Here is a more complete example that builds a code review agent system with custom configuration:

```python
from claude_code_sdk import ClaudeCode, AgentConfig

# Create a specialized code review agent
review_agent = ClaudeCode(
    model="sonnet",
    system_prompt="""You are a senior code reviewer. Your job is to:
    1. Check for bugs and logic errors
    2. Identify security vulnerabilities
    3. Suggest performance improvements
    4. Verify error handling completeness
    5. Check code style consistency

    Be specific — always reference file names and line numbers.
    Categorize findings as: CRITICAL, WARNING, or SUGGESTION.
    """,
    tools=["read", "grep", "glob"],
    max_turns=10
)

# Run the review on specific files
result = review_agent.run(
    "Review the authentication module in src/auth/ for security "
    "issues. Focus on token handling, password hashing, and "
    "session management."
)

print("=== Code Review Results ===")
print(result.output)
```

### Building a Multi-Agent System

You can orchestrate multiple agents programmatically to create custom workflows:

```python
from claude_code_sdk import ClaudeCode

# Define specialized agents
explorer = ClaudeCode(
    model="haiku",  # Fast model for exploration
    system_prompt="You are a codebase explorer. Find files and patterns quickly.",
    tools=["read", "grep", "glob"],
    max_turns=5
)

implementer = ClaudeCode(
    model="sonnet",  # Balanced model for implementation
    system_prompt="You are a senior developer. Write clean, tested code.",
    tools=["read", "write", "edit", "bash", "grep", "glob"],
    max_turns=20
)

reviewer = ClaudeCode(
    model="opus",  # Most capable model for review
    system_prompt="You are a tech lead reviewing code. Be thorough.",
    tools=["read", "grep", "glob"],
    max_turns=10
)

# Orchestrate a pipeline
async def implement_feature(description: str):
    # Step 1: Explore the codebase to understand context
    exploration = await explorer.run(
        f"Explore the codebase and find all files relevant to: {description}. "
        f"Map out the architecture and identify where changes are needed."
    )

    # Step 2: Implement the feature
    implementation = await implementer.run(
        f"Implement the following feature: {description}\n\n"
        f"Codebase context:\n{exploration.output}\n\n"
        f"Write the code, create necessary files, and add tests."
    )

    # Step 3: Review the implementation
    review = await reviewer.run(
        f"Review the implementation of: {description}\n\n"
        f"Changes made:\n{implementation.output}\n\n"
        f"Check for bugs, security issues, and code quality."
    )

    return {
        "exploration": exploration.output,
        "implementation": implementation.output,
        "review": review.output,
    }
```

### Defining Custom Tools

The SDK allows you to define custom tools that your agents can use:

```python
from claude_code_sdk import ClaudeCode, Tool

# Define a custom tool
jira_tool = Tool(
    name="create_jira_ticket",
    description="Creates a Jira ticket for tracking work items",
    parameters={
        "title": {"type": "string", "description": "Ticket title"},
        "description": {"type": "string", "description": "Ticket description"},
        "priority": {"type": "string", "enum": ["low", "medium", "high", "critical"]},
    },
    handler=lambda params: create_jira_ticket(**params)  # Your implementation
)

# Create an agent with the custom tool
agent = ClaudeCode(
    model="sonnet",
    system_prompt="You are a project manager agent. Create tickets for work items.",
    tools=["read", "grep", jira_tool],  # Mix built-in and custom tools
    max_turns=10
)

result = agent.run(
    "Review the TODO comments in the codebase and create Jira tickets "
    "for each one with appropriate priority levels."
)
```

### Key SDK Concepts

| Concept | Description |
|---------|-------------|
| **Agent** | A configured Claude Code instance with specific tools, system prompt, and model |
| **Tool** | A capability the agent can invoke (built-in like `read`/`grep`, or custom) |
| **Turn** | One cycle of the agent thinking and acting. `max_turns` limits total cycles |
| **System Prompt** | Instructions that shape the agent's behavior and expertise |
| **Model** | Which Claude model to use (`haiku` for speed, `sonnet` for balance, `opus` for capability) |

---

## 6. Practical Multi-Agent Examples

### Example 1: Full-Stack Feature Implementation

```
User Prompt:
  "Implement a user profile feature with avatar upload,
   bio editing, and social links."

Main Agent orchestrates:

┌─────────────────────────────────────────────────────┐
│  Main Agent: "Implement user profile feature"       │
│                                                     │
│  ├── Sub-agent 1 (Plan):                            │
│  │   "Design the user profile feature. Define the   │
│  │    database schema additions to the User model,  │
│  │    the API endpoints needed, the file upload     │
│  │    strategy for avatars, and the React component  │
│  │    hierarchy."                                   │
│  │   → Output: Detailed implementation plan         │
│  │                                                  │
│  ├── Sub-agent 2 (General-Purpose):                 │
│  │   "Create the database migration to add avatar,  │
│  │    bio, and social_links fields to the users     │
│  │    table. Use the project's migration tool."     │
│  │   → Output: Migration file created               │
│  │                                                  │
│  ├── Sub-agent 3 (General-Purpose):                 │
│  │   "Build the REST API endpoints:                 │
│  │    - GET /api/profile/:id                        │
│  │    - PUT /api/profile/:id                        │
│  │    - POST /api/profile/:id/avatar                │
│  │    Include input validation and auth middleware." │
│  │   → Output: API routes implemented               │
│  │                                                  │
│  ├── Sub-agent 4 (General-Purpose):                 │
│  │   "Create React components:                      │
│  │    - ProfilePage (main container)                │
│  │    - AvatarUpload (drag-and-drop image upload)   │
│  │    - BioEditor (rich text editor for bio)        │
│  │    - SocialLinks (add/edit/remove social links)  │
│  │    Use the project's existing component library." │
│  │   → Output: React components created             │
│  │                                                  │
│  └── Sub-agent 5 (Bash):                            │
│      "Run the test suite: npm test                  │
│       Then run the linter: npm run lint             │
│       Report any failures."                         │
│      → Output: All tests pass, 2 lint warnings      │
│                                                     │
│  Main Agent synthesizes:                            │
│  "User profile feature implemented. Created 8 new   │
│   files, modified 3 existing files. All tests pass. │
│   Two minor lint warnings in ProfilePage.tsx..."    │
└─────────────────────────────────────────────────────┘
```

### Example 2: Comprehensive Codebase Audit

```
User Prompt:
  "Audit this codebase for quality, security, performance,
   and test coverage."

Main Agent orchestrates (Fan-Out / Fan-In):

┌─────────────────────────────────────────────────────┐
│  Main Agent: "Audit the codebase"                   │
│                                                     │
│  ├── Sub-agent 1 (Explore): Security Audit          │
│  │   "Search for security vulnerabilities:          │
│  │    - Unsanitized user input                      │
│  │    - SQL injection risks                         │
│  │    - Hardcoded secrets or API keys               │
│  │    - Missing CSRF protection                     │
│  │    - Insecure cookie configuration               │
│  │    - Missing rate limiting                       │
│  │    Report each finding with file, line, and      │
│  │    severity (critical/high/medium/low)."         │
│  │   → Found 4 critical, 7 high, 12 medium issues  │
│  │                                                  │
│  ├── Sub-agent 2 (Explore): Performance Audit       │
│  │   "Identify performance bottlenecks:             │
│  │    - N+1 database queries                        │
│  │    - Missing database indexes                    │
│  │    - Unoptimized loops or algorithms             │
│  │    - Large bundle imports                        │
│  │    - Missing caching opportunities               │
│  │    - Synchronous operations that should be async" │
│  │   → Found 6 N+1 queries, 3 missing indexes      │
│  │                                                  │
│  ├── Sub-agent 3 (Explore): Code Quality Audit      │
│  │   "Check code quality:                           │
│  │    - Functions longer than 50 lines              │
│  │    - Deeply nested conditionals (>3 levels)      │
│  │    - Duplicated code blocks                      │
│  │    - Inconsistent naming conventions             │
│  │    - Missing or outdated documentation           │
│  │    - Dead code and unused imports"               │
│  │   → Found 15 long functions, 8 duplications      │
│  │                                                  │
│  └── Sub-agent 4 (Bash): Test Coverage Audit        │
│      "Run the test suite with coverage reporting:   │
│       npm test -- --coverage                        │
│       Identify modules with less than 60% coverage  │
│       and critical paths with no tests at all."     │
│      → Overall coverage: 67%. 4 modules below 60%   │
│                                                     │
│  Main Agent produces unified audit report:          │
│  "## Codebase Audit Report                          │
│   ### Critical Findings: 4 security issues...       │
│   ### High Priority: 7 security + 6 performance... │
│   ### Recommendations: [prioritized action items]"  │
└─────────────────────────────────────────────────────┘
```

### Example 3: JavaScript to TypeScript Migration

```
User Prompt:
  "Migrate this project from JavaScript to TypeScript."

Main Agent orchestrates (Pipeline + Fan-Out):

┌─────────────────────────────────────────────────────┐
│  Main Agent: "Migrate from JavaScript to TypeScript" │
│                                                     │
│  Step 1 — Plan Agent:                               │
│  "Analyze the JavaScript project and create a       │
│   TypeScript migration plan. Identify all .js files, │
│   categorize them (utilities, components, routes,   │
│   tests), determine the dependency order, and       │
│   define the TypeScript configuration needed."      │
│  → Output: Migration plan with 4 phases             │
│                                                     │
│  Step 2 — Fan-Out (parallel conversion):            │
│  ├── Sub-agent A: "Convert all utility functions    │
│  │   in src/utils/ from .js to .ts. Add proper      │
│  │   type annotations for all function parameters   │
│  │   and return types. Create shared type            │
│  │   definitions in src/types/."                    │
│  │                                                  │
│  ├── Sub-agent B: "Convert all React components     │
│  │   in src/components/ from .jsx to .tsx. Add       │
│  │   Props interfaces for each component. Type       │
│  │   all useState, useEffect, and custom hooks."    │
│  │                                                  │
│  ├── Sub-agent C: "Convert all API routes in        │
│  │   src/routes/ from .js to .ts. Add request and   │
│  │   response type definitions. Type the database   │
│  │   query results."                                │
│  │                                                  │
│  └── Sub-agent D: "Update the build configuration:  │
│      - Create tsconfig.json with strict mode        │
│      - Update package.json scripts for TypeScript   │
│      - Update webpack/vite config for .ts/.tsx      │
│      - Add necessary @types/ devDependencies"       │
│                                                     │
│  Step 3 — Bash Agent:                               │
│  "Run the TypeScript compiler: npx tsc --noEmit     │
│   Fix any type errors and report results."          │
│                                                     │
│  Step 4 — Review Agent:                             │
│  "Review the TypeScript migration for:              │
│   - Proper use of strict types (avoid 'any')        │
│   - Consistent type naming conventions              │
│   - Missing type definitions                        │
│   - Correct generic usage"                          │
└─────────────────────────────────────────────────────┘
```

---

## 7. Best Practices for Sub-agents

### 1. Give Each Sub-agent a Clear, Focused Task

Sub-agents work best when they have a single, well-defined objective. Avoid giving one sub-agent a vague or multi-faceted task.

**Good** — Clear and focused:
```
"Search src/routes/ for all Express route handlers that do not have
 error handling middleware. List each file, the route path, and
 the HTTP method."
```

**Bad** — Vague and overloaded:
```
"Check the routes for issues."
```

### 2. Include Relevant Context in the Prompt

Sub-agents do not inherit the parent's conversation history. If they need specific context, you must include it in their task prompt.

**Good** — Self-contained with context:
```
"The project uses Express.js with Prisma ORM and PostgreSQL.
 Authentication is handled via JWT tokens stored in HTTP-only cookies.
 The auth middleware is in src/middleware/auth.js.

 Task: Check all routes in src/routes/admin/ to verify they use
 the auth middleware and require the 'admin' role."
```

**Bad** — Assumes context the sub-agent does not have:
```
"Check if the admin routes are properly protected."
```

### 3. Match Sub-agent Type to Task

Use the lightest agent type that can accomplish the task:

- **Explore agents** for read-only search and investigation (fastest)
- **Bash agents** for running commands (fast)
- **Plan agents** for analysis and strategy (medium)
- **General-purpose agents** for complex tasks requiring multiple tools (slowest but most capable)

### 4. Do Not Over-Parallelize

Not every task benefits from parallelization. If sub-tasks have dependencies, forcing them into parallel execution leads to errors.

**Good candidates for parallelization**:
- Searching different directories
- Auditing different aspects of code quality
- Implementing independent components

**Bad candidates for parallelization**:
- Task B depends on Task A's output
- Database migration must run before API code that uses new columns
- Tests should run after implementation is complete

### 5. Structure Your Prompts to Encourage Sub-agents

When you want Claude Code to use sub-agents, structure your prompt with clearly separable sub-tasks:

```
"I need you to do three things:
 1. Find all deprecated API endpoints in the codebase
 2. Check which clients are still calling those endpoints
 3. Create a migration guide for moving to the new endpoints

 These can be done in parallel for steps 1 and 2, then
 step 3 depends on both results."
```

### 6. Monitor Sub-agent Results for Quality

The parent agent should validate sub-agent results before presenting them to the user. This includes:

- Checking for contradictions between sub-agents
- Verifying that all sub-tasks were completed
- Identifying gaps or missed areas
- Synthesizing a coherent overall narrative

### 7. Use Specific File Paths and Patterns

Help sub-agents find what they need quickly by being specific about locations:

**Good**:
```
"Search for authentication logic in these locations:
 - src/middleware/auth.js
 - src/routes/auth/
 - src/services/auth-service.js
 - src/utils/jwt.js"
```

**Less good**:
```
"Search for authentication logic somewhere in the project."
```

---

## 8. Limitations and Considerations

### Context Isolation

Sub-agents do **not** share context with each other. Each sub-agent starts with only the prompt it receives from the parent agent. If Sub-agent A discovers something that Sub-agent B needs to know, only the parent agent can bridge that gap by spawning a follow-up agent with the combined context.

**Implication**: For tasks where findings in one area affect work in another area, consider using the Pipeline or Supervisor pattern instead of Fan-Out.

### Token Consumption

Each sub-agent consumes its own tokens independently. A workflow with 5 sub-agents uses roughly 5x the tokens of a single agent (plus the parent's own token usage for orchestration).

**Implication**: Use sub-agents when the parallelization benefit justifies the cost. For simple tasks, a single agent is more token-efficient.

### Coordination Complexity

The parent agent must correctly decompose tasks, write effective sub-agent prompts, and synthesize results. For highly interconnected tasks, this coordination overhead can outweigh the benefits.

**Implication**: Sub-agents work best for tasks with clear boundaries and minimal inter-dependencies.

### Result Size

Sub-agents return their results as text to the parent agent. Very large results (e.g., analyzing hundreds of files) may need to be summarized by the sub-agent before returning, or the parent's context window may be overwhelmed.

**Implication**: Ask sub-agents to return structured, summarized results rather than raw data dumps.

### Tool Access Boundaries

Sub-agents can only use the tools they are given. An Explore agent cannot edit files, and a Bash agent cannot read file contents. If a sub-agent encounters a task that requires tools it does not have, it will report that it cannot complete the task.

**Implication**: Choose the right sub-agent type, or use a general-purpose agent when the task might require diverse tools.

### No Direct User Interaction

Sub-agents cannot ask the user for clarification. If a sub-agent encounters ambiguity, it must make its best judgment or report the ambiguity in its results for the parent agent to resolve.

**Implication**: Write clear, unambiguous sub-agent prompts. Anticipate edge cases and include instructions for handling them.

---

## 9. Exercises

### Exercise 1: Designing a Fan-Out Workflow

**Objective**: Practice decomposing a complex task into parallel sub-tasks.

**Scenario**: You are asked to evaluate a Node.js e-commerce application for production readiness.

**Task**:
1. Identify at least 5 independent areas that should be evaluated (e.g., security, performance, error handling, logging, documentation).
2. For each area, write a specific sub-agent prompt that could be used with the Task tool. Each prompt should:
   - Specify what to look for
   - Define where to look (directories, file patterns)
   - Describe the expected output format
3. Describe how the main agent should synthesize the results into a production readiness report.

**Expected deliverable**: A written document describing:
- The 5+ sub-tasks with their prompts
- Which sub-agent type you would use for each
- The synthesis strategy for the main agent

**Evaluation criteria**:
- Are the sub-tasks truly independent (parallelizable)?
- Are the prompts specific and self-contained?
- Does the synthesis strategy address potential conflicts between sub-agent findings?

---

### Exercise 2: Building a Pipeline Workflow

**Objective**: Design a sequential multi-agent pipeline where each stage depends on the previous one.

**Scenario**: You need to add internationalization (i18n) support to an existing React application.

**Task**:
1. Design a 4-stage pipeline:
   - **Stage 1 (Explore)**: Identify all hardcoded user-facing strings in the application
   - **Stage 2 (Plan)**: Design the i18n architecture (library choice, file structure, key naming convention)
   - **Stage 3 (Implement)**: Extract strings into translation files and replace hardcoded strings with translation function calls
   - **Stage 4 (Verify)**: Run the application and tests to verify nothing is broken
2. For each stage, write the sub-agent prompt, specifying what context from previous stages it needs.
3. Identify what could go wrong at each stage and how the pipeline should handle failures.

**Expected deliverable**: A written pipeline specification with:
- 4 stage definitions with prompts
- Context passing strategy between stages
- Error handling plan for each stage

---

### Exercise 3: Hands-On Multi-Agent Codebase Audit

**Objective**: Use Claude Code to perform an actual multi-agent codebase audit.

**Task**:
1. Choose an open-source project on your machine (or clone one, such as a popular Express.js starter template).
2. Ask Claude Code to perform a comprehensive audit with this prompt:

```
Audit this codebase across four dimensions. For each dimension,
search thoroughly and provide specific findings with file paths
and line numbers:

1. Security: Look for injection vulnerabilities, hardcoded secrets,
   missing input validation, and insecure configurations.

2. Performance: Identify N+1 queries, missing indexes, expensive
   computations in hot paths, and memory leaks.

3. Code Quality: Find functions over 50 lines, deeply nested logic,
   code duplication, and inconsistent patterns.

4. Error Handling: Check for unhandled promise rejections, empty
   catch blocks, missing error boundaries, and generic error messages.

Produce a prioritized report with severity levels for each finding.
```

3. Observe how Claude Code decomposes this into sub-agents. Note which sub-agent types are used and how results are synthesized.
4. Evaluate the quality of the audit report. Were there any findings that a single-agent approach might have missed?

**Expected deliverable**: The audit report and your observations on how the multi-agent workflow performed.

---

### Exercise 4: Custom Agent System with the SDK

**Objective**: Design (and optionally implement) a custom multi-agent system using the Claude Agent SDK.

**Scenario**: You want to build an automated PR review system that runs whenever a pull request is opened.

**Task**:
1. Design an agent system with at least 3 specialized agents:
   - **Diff Analyzer Agent**: Reads the PR diff, identifies changed files, and categorizes changes (new feature, bug fix, refactor, etc.)
   - **Code Review Agent**: Reviews the actual code changes for bugs, style issues, and potential problems
   - **Test Coverage Agent**: Checks if the changed code has adequate test coverage

2. Write the SDK code (Python or TypeScript) that:
   - Creates each agent with appropriate system prompts and tools
   - Orchestrates them in the right order (some parallel, some sequential)
   - Collects and formats results into a PR review comment

3. Define error handling: What happens if one agent fails? How do you handle timeouts?

**Starter code**:

```python
from claude_code_sdk import ClaudeCode

# Agent 1: Diff Analyzer
diff_analyzer = ClaudeCode(
    model="haiku",
    system_prompt="""You analyze git diffs. For each changed file:
    - Classify the change: feature, bugfix, refactor, test, docs, config
    - Summarize what changed in 1-2 sentences
    - Rate the risk level: low, medium, high
    Output as structured JSON.""",
    tools=["bash", "read"],
    max_turns=5
)

# Agent 2: Code Reviewer
code_reviewer = ClaudeCode(
    model="sonnet",
    system_prompt="""You are a senior code reviewer. For each finding:
    - Specify file path and line number
    - Classify as: bug, security, performance, style, suggestion
    - Explain the issue clearly
    - Provide a suggested fix
    Be constructive and specific.""",
    tools=["read", "grep", "glob"],
    max_turns=15
)

# Agent 3: Test Coverage Checker
test_checker = ClaudeCode(
    model="sonnet",
    system_prompt="""You check test coverage for changed code.
    - Identify which changed functions/methods have tests
    - Identify which do NOT have tests
    - For untested code, suggest what tests should be written
    - Check that existing tests still cover the changed behavior""",
    tools=["read", "grep", "glob", "bash"],
    max_turns=10
)

# TODO: Implement the orchestration logic
# 1. Run diff_analyzer first to understand what changed
# 2. Run code_reviewer and test_checker in parallel
#    (both need the diff analysis as context)
# 3. Combine all results into a formatted review comment
```

**Expected deliverable**: Complete SDK code with orchestration logic, error handling, and output formatting.

---

## 10. Key Takeaways

1. **Sub-agents are child Claude Code instances** that run independently with their own context and tools. The parent agent delegates tasks and collects results.

2. **The Task tool** is how Claude Code internally spawns sub-agents. You do not call it directly, but you can structure your prompts to encourage its use.

3. **Choose the right sub-agent type** for the job: Explore for search, Plan for architecture, Bash for commands, and General-purpose for complex multi-step tasks.

4. **Four key orchestration patterns** govern multi-agent workflows:
   - **Fan-Out / Fan-In** for parallel independent tasks
   - **Pipeline** for sequential dependent stages
   - **Specialist Delegation** for domain-specific work
   - **Supervisor** for iterative, adaptive workflows

5. **The Claude Agent SDK** lets you build custom multi-agent systems programmatically, with custom tools, specialized prompts, and flexible orchestration.

6. **Sub-agents do not share context** with each other. Only the parent agent can bridge information between sub-agents.

7. **Each sub-agent consumes its own tokens.** Use sub-agents when parallelization benefits outweigh the additional cost.

8. **Write clear, specific, self-contained prompts** for sub-agents. Include necessary context since they do not inherit the parent's conversation history.

9. **Do not over-parallelize.** Some tasks have natural dependencies that require sequential execution.

10. **Combining patterns** (e.g., Pipeline + Fan-Out) often produces the best results for complex, real-world workflows.

---

## 11. Next Module

Ready to extend Claude Code's capabilities even further? In **Module 6**, we explore how to connect Claude Code to external services and tools:

**[Module 6: MCP Servers & Tools Integration -->](../module-06-mcp-servers/README.md)**

In Module 6 you will learn:
- What the Model Context Protocol (MCP) is and why it matters
- How to connect Claude Code to external tools and data sources via MCP servers
- Setting up popular MCP servers (GitHub, Slack, databases, and more)
- Building your own custom MCP server
- Combining MCP tools with sub-agents for powerful automated workflows

---

**[<-- Module 4: Advanced Prompting & Agentic Coding](../module-04-advanced-prompting/README.md)** | **[Course Home](../../README.md)** | **[Module 6: MCP Servers & Tools Integration -->](../module-06-mcp-servers/README.md)**
