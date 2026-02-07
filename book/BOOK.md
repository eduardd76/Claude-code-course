# The Complete Claude Code Book

## A Comprehensive Guide to Mastering Anthropic's AI-Powered CLI

*From Beginner to Expert — Everything You Need to Know About Claude Code*

---

## Foreword

The way we write software is changing. Not incrementally — fundamentally.

Claude Code, Anthropic's agentic command-line interface, represents a new paradigm in software development. Unlike chat-based AI tools where you copy-paste code snippets, or autocomplete engines that guess your next line, Claude Code operates as an autonomous agent in your terminal. It reads your codebase, writes multi-file features, runs tests, manages git workflows, and iterates on its own work.

This book is the definitive guide to mastering Claude Code. Whether you're a beginner who just installed it or a senior engineer looking to 10x your productivity, you'll find actionable techniques, real-world examples, and battle-tested workflows here.

**Who This Book Is For:**
- **Beginner developers** who want to learn AI-assisted coding (start with Part I)
- **Intermediate developers** ready for advanced prompting and multi-agent workflows (Part II)
- **Senior engineers** seeking to automate workflows and build custom tooling (Part III)
- **Team leads** looking to standardize AI-assisted development practices (Part IV)

**How to Use This Book:**
- Read front-to-back for a complete learning journey
- Jump to specific chapters as a reference
- Use the appendices for quick lookups
- Try the exercises at the end of each chapter

Let's begin.

---

## Table of Contents

### Part I: Foundations
- [Chapter 1: Introduction to Claude Code](#chapter-1-introduction-to-claude-code)
- [Chapter 2: Installation & Setup](#chapter-2-installation--setup)
- [Chapter 3: Core Commands & Workflows](#chapter-3-core-commands--workflows)

### Part II: Advanced Techniques
- [Chapter 4: Advanced Prompting & Agentic Coding](#chapter-4-advanced-prompting--agentic-coding)
- [Chapter 5: Sub-agents & Multi-Agent Workflows](#chapter-5-sub-agents--multi-agent-workflows)
- [Chapter 6: MCP Servers & Tools Integration](#chapter-6-mcp-servers--tools-integration)

### Part III: Mastery
- [Chapter 7: Skills & Automation](#chapter-7-skills--automation)
- [Chapter 8: Hooks & Custom Workflows](#chapter-8-hooks--custom-workflows)
- [Chapter 9: Real-World Projects & Case Studies](#chapter-9-real-world-projects--case-studies)

### Part IV: Expert-Level
- [Chapter 10: Best Practices & Pro Hacks](#chapter-10-best-practices--pro-hacks)

### Appendices
- [Appendix A: Complete Command Reference](#appendix-a-complete-command-reference)
- [Appendix B: CLAUDE.md Templates](#appendix-b-claudemd-templates)
- [Appendix C: Resources & Community](#appendix-c-resources--community)
- [Appendix D: Glossary](#appendix-d-glossary)

---

# Part I: Foundations

---

## Chapter 1: Introduction to Claude Code

### What is Claude Code?

Claude Code is **Anthropic's official agentic command-line interface (CLI) tool** purpose-built for software engineering. It is not a chatbot with coding knowledge. It is not an autocomplete engine. It is an autonomous agent that lives in your terminal and works alongside you as a capable engineering partner.

| Feature | Description |
|---|---|
| **Terminal-native** | Runs directly in your shell — no browser, no IDE plugin required |
| **File system access** | Reads, writes, creates, and modifies files across your entire project |
| **Shell execution** | Runs commands, scripts, tests, linters, builds — anything your terminal can do |
| **Git integration** | Commits, branches, diffs, rebases, creates PRs — full git workflow support |
| **Codebase awareness** | Searches and understands your entire project structure, not just open files |
| **Built on Claude** | Powered by Anthropic's latest models (Claude Sonnet and Claude Opus) |

### What Does It Actually Do?

In practical terms, Claude Code can:

- Read your entire codebase and understand how components connect
- Write new features spanning multiple files
- Debug issues by reading logs, tracing code paths, and running tests
- Refactor code while maintaining consistency across the project
- Execute shell commands to verify its own work
- Manage your git workflow from staging to pull request creation
- Search for patterns, dependencies, and usages across thousands of files

```bash
# Start Claude Code in your project directory
$ cd my-project
$ claude

# Give it a task in plain English
> Add input validation to the user registration endpoint.
  Ensure email format is checked, password has minimum 8 characters,
  and return proper 400 error responses with descriptive messages.
```

Claude Code then autonomously reads your existing code, identifies the relevant files, writes the validation logic, and can run your test suite to confirm everything works.

### The Agentic Coding Paradigm

AI-assisted coding has evolved through three distinct generations:

**Generation 1: Chat-Based AI (Copy-Paste)** — Tools like ChatGPT. You describe what you want, copy the generated code, paste it into your editor, modify it to fit, and repeat when you hit errors. The AI has no awareness of your project.

**Generation 2: Copilot-Style (Autocomplete)** — GitHub Copilot and similar tools suggest code inline as you type. Reactive, not proactive. Limited to single-file context. Cannot execute anything.

**Generation 3: Agentic Coding (Autonomous Agent)** — Claude Code. The AI has direct access to your file system, terminal, and git. It plans, executes, and iterates. It reads files, writes code, runs tests, and fixes issues in a continuous loop.

The agent loop looks like this:

```
Think → Plan → Execute → Verify → Iterate
  ↑                                    |
  └────────────────────────────────────┘
```

### Claude Code vs Other AI Coding Tools

| Tool | Type | Strengths | Limitations |
|------|------|-----------|-------------|
| **Claude Code** | Agentic CLI | Full autonomy, tool use, multi-file, terminal-native | Requires terminal comfort, API costs |
| **GitHub Copilot** | Autocomplete | Fast inline suggestions, IDE-native | Single-file, no execution, reactive |
| **ChatGPT** | Chat-based | Broad knowledge, good explanations | No project access, copy-paste workflow |
| **Cursor** | IDE agent | IDE-integrated, visual diffs | IDE-specific, less CLI power |
| **Aider** | CLI agent | Open source, git-aware | Fewer tools, no sub-agents |

### Key Concepts

- **The Claude Code CLI** — The command-line tool itself
- **CLAUDE.md** — A markdown file providing persistent project context
- **Slash commands** — Special commands like `/help`, `/init`, `/compact`
- **Tool permissions** — Controls what Claude Code can do (file access, shell, etc.)
- **Headless mode** — Non-interactive mode for scripts and CI/CD (`-p` flag)
- **Sub-agents** — Child agent instances for parallel work
- **MCP** — Model Context Protocol for external tool integration
- **Skills** — Custom slash commands for reusable workflows

---

## Chapter 2: Installation & Setup

### Prerequisites

| Requirement | Details |
|---|---|
| **Node.js** | Version 18 or higher (`node --version`) |
| **Anthropic API Key** | From console.anthropic.com, or Claude Pro/Max subscription |
| **Terminal / Shell** | bash, zsh, fish, or PowerShell |
| **Git** | Recommended — Claude Code works best in git repositories |

**Supported OS:** macOS (Intel + Apple Silicon), Linux, Windows (via WSL only)

### Installation

```bash
# Method 1: Global install via npm (recommended)
npm install -g @anthropic-ai/claude-code
claude --version

# Method 2: Run without installing (npx)
npx @anthropic-ai/claude-code

# Update to latest
npm update -g @anthropic-ai/claude-code
```

### Authentication

```bash
# Option 1: API Key (set environment variable)
export ANTHROPIC_API_KEY=sk-ant-your-key-here

# Add to shell profile for persistence
echo 'export ANTHROPIC_API_KEY=sk-ant-your-key-here' >> ~/.bashrc

# Option 2: OAuth (Claude Pro/Max subscription)
# Simply run `claude` and follow the browser-based login flow
```

### First Run

```bash
cd your-project
claude
# Claude Code launches with a welcome screen
# Type your first prompt and press Enter
```

### The CLAUDE.md File — Your Project Memory

CLAUDE.md is the most important configuration file for Claude Code. It provides persistent context that Claude reads at the start of every session.

Place it at your project root. Include:

```markdown
# Project Name

## Architecture
- Brief description of tech stack and structure

## Commands
- Build: `npm run build`
- Test: `npm test`
- Lint: `npm run lint`

## Code Style
- Key conventions and patterns

## Important Notes
- Things Claude should know or avoid
```

Use `/init` to auto-generate a CLAUDE.md based on your project.

### The .claude/ Directory

```
.claude/
├── settings.json       # Project-level settings (permissions, hooks, MCP)
├── settings.local.json # Local overrides (not committed)
└── commands/           # Custom slash commands (skills)
    ├── review.md
    └── deploy.md
```

### Permission & Trust Configuration

Claude Code has a permission system to control what tools it can use:

- **Allow**: Tools that run without asking (e.g., Read, Grep)
- **Ask**: Tools that prompt for approval (default for Write, Bash)
- **Deny**: Tools that are blocked entirely

Configure in settings.json:
```json
{
  "permissions": {
    "allow": ["Read", "Glob", "Grep", "Bash(npm test*)"],
    "deny": ["Bash(rm -rf*)"]
  }
}
```

### IDE Integration

- **VS Code**: Install the Claude Code extension for inline access
- **JetBrains**: Plugin available for IntelliJ, WebStorm, etc.
- **Terminal alongside IDE**: Run Claude Code in a split terminal

---

## Chapter 3: Core Commands & Workflows

### Interactive Mode

```bash
claude                          # Start fresh session
claude "explain this codebase"  # Start with initial prompt
claude -c                       # Continue last conversation
claude --resume                 # Resume a specific conversation
```

### Non-Interactive / Headless Mode

```bash
claude -p "find all TODO comments"              # One-shot command
cat error.log | claude -p "analyze these errors" # Pipe input
claude -p "list API endpoints" --output-format json  # JSON output
```

### Essential Slash Commands

| Command | Description |
|---------|-------------|
| `/help` | Show available commands |
| `/init` | Initialize CLAUDE.md for current project |
| `/compact` | Compress conversation to save context |
| `/clear` | Clear conversation history |
| `/cost` | Show token usage and costs |
| `/model` | Switch Claude model (sonnet/opus) |
| `/permissions` | Manage tool permissions |
| `/memory` | View/edit CLAUDE.md |

### Command-Line Flags

| Flag | Description |
|------|-------------|
| `-p "prompt"` | Non-interactive mode |
| `-c` / `--continue` | Continue last conversation |
| `--resume` | Resume specific conversation |
| `--model sonnet` | Select model |
| `--output-format json` | JSON output |
| `--verbose` | Verbose logging |
| `--max-turns N` | Limit agent turns |
| `--dangerously-skip-permissions` | Skip permission prompts (CI/CD) |

### Working with Files

```
"read src/index.ts and explain it"
"fix the bug on line 42 of server.js"
"create a new React component called UserProfile"
"refactor the auth module across all files"
"find where the database connection is configured"
```

### Working with Git

```
"commit these changes with a descriptive message"
"create a PR for the current branch"
"review the diff and suggest improvements"
"create a new branch for the login feature"
"summarize changes since yesterday"
```

### Working with Tests

```
"run the test suite and fix any failures"
"write tests for the UserService class"
"increase code coverage for the auth module"
```

### Context Management

- Use `/compact` proactively after 3-4 major interactions
- Use `/clear` between unrelated tasks
- Use `--continue` to maintain state across sessions
- Reference specific files instead of saying "search the codebase"
- Break large tasks into smaller, focused prompts

### Daily Workflow Patterns

```bash
# Morning: Catch up
claude "summarize changes since yesterday"

# Development: Build features
claude "implement user search following existing patterns"

# Review: Check your work
claude "review my changes for bugs and security issues"

# Debug: Fix issues
npm test 2>&1 | claude -p "fix these test failures"

# End of day: Commit
claude "commit my changes with a descriptive message"
```

---

# Part II: Advanced Techniques

---

## Chapter 4: Advanced Prompting & Agentic Coding

### The Art of Prompting Claude Code

Claude Code is not a chatbot — it's an agent. Prompts should be task-oriented, specific, and constrained.

**Bad prompt:** "fix the login"

**Good prompt:** "The login form at src/components/LoginForm.tsx throws a 401 error when users with special characters in their password try to authenticate. Debug and fix the password encoding."

### Prompting Patterns That Work

**The STAR Pattern** (Situation, Task, Action, Result):
> "The user dashboard (situation) needs a search feature (task). Add a search bar component that filters the user list by name and email (action). It should match our existing Material UI components (result expectation)."

**The Constraint Pattern** — Tell Claude what NOT to do:
> "Refactor the database module. Do NOT change any public interfaces. Keep backward compatibility."

**The Example Pattern** — Show what you want:
> "Create an API endpoint similar to GET /users but for /products. Follow the same controller-service-repository pattern."

**The Checklist Pattern** — Break down complex tasks:
> "Implement user authentication: 1) Add bcrypt for password hashing, 2) Create JWT token generation, 3) Add middleware for route protection, 4) Write tests for each component"

**The Iterative Pattern** — Build incrementally:
> "Create the basic component" → "Add form validation" → "Add error handling" → "Add tests"

### Guiding the Agentic Loop

- **Let Claude explore** for open-ended tasks
- **Be prescriptive** for specific implementations
- **Interrupt with Escape/Ctrl+C** when it goes off track
- **Provide corrections**: "stop — use PostgreSQL not MySQL"
- **Request reasoning**: "explain your approach before implementing"

### Context Window Management

- Start with the most important information
- Use /compact regularly
- Reference specific files rather than entire codebases
- Signs of low context: Claude forgets earlier instructions, responses become less coherent
- Fix: /compact or /clear and restart with fresh context

### The CLAUDE.md Prompting Strategy

Use CLAUDE.md as a persistent system prompt that includes:
- Architecture decisions and patterns
- Coding standards and conventions
- Build/test/lint commands
- DO NOT rules for anti-patterns
- Example code snippets for common patterns

### Debugging with Claude Code

```bash
# Provide error messages directly
"I get this error when running npm test: [paste exact error]"

# Have Claude read logs
"read the last 50 lines of app.log and diagnose the issue"

# Pipe errors directly
npm test 2>&1 | claude -p "analyze and fix these test failures"
```

---

## Chapter 5: Sub-agents & Multi-Agent Workflows

### What Are Sub-agents?

Sub-agents are child instances of Claude Code spawned by the main agent. They run independently with their own context and tool access. The parent agent delegates tasks and collects results.

Think of it as a tech lead delegating to team members.

### Sub-agent Types

| Type | Use For | Tools |
|------|---------|-------|
| **Explore** | Fast codebase search, file search | Read, Glob, Grep |
| **Plan** | Architecture planning, strategy | Read, Glob, Grep |
| **Bash** | Command execution, builds | Bash |
| **General-purpose** | Complex multi-step research | All tools |

### Multi-Agent Workflow Patterns

**Fan-Out / Fan-In:**
```
Main Agent: "Audit the codebase"
├── Sub-agent 1: "Check for security vulnerabilities"
├── Sub-agent 2: "Identify performance bottlenecks"
├── Sub-agent 3: "Find code quality issues"
└── Sub-agent 4: "Check test coverage gaps"
```

**Pipeline:**
```
Plan Agent → Code Agent → Test Agent → Review Agent
```

**Specialist Delegation:**
```
Main Agent: "Implement user profile feature"
├── Database Agent: "Create schema and migrations"
├── Backend Agent: "Build REST API endpoints"
├── Frontend Agent: "Create React components"
└── Test Agent: "Write integration tests"
```

### The Claude Agent SDK

Build custom agent systems programmatically:

```python
from claude_code_sdk import query

# Basic query
result = query(
    prompt="Find all Python files with TODO comments",
    options={"max_turns": 5, "model": "sonnet"}
)
```

### Best Practices for Sub-agents

- Give each sub-agent a clear, focused task
- Include relevant context in the sub-agent prompt
- Use Explore agents for research, general-purpose for complex tasks
- Don't over-parallelize — some tasks have dependencies
- Monitor sub-agent results for quality

---

## Chapter 6: MCP Servers & Tools Integration

### What is MCP (Model Context Protocol)?

MCP is an open protocol for connecting AI models to external tools and data. Think of it as **"USB for AI"** — a universal connector.

```
Claude Code (MCP Client)
       ↕
MCP Protocol (JSON-RPC over stdio/SSE)
       ↕
MCP Server
       ↕
External Service (Database, API, File System, etc.)
```

### Configuring MCP Servers

In `.claude/settings.json`:
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {"GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"}
    },
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "${DATABASE_URL}"]
    }
  }
}
```

Management commands:
```bash
claude mcp add github -- npx -y @modelcontextprotocol/server-github
claude mcp list
claude mcp remove github
```

### Popular MCP Servers

| Server | Purpose |
|--------|---------|
| **GitHub** | Issues, PRs, repos |
| **PostgreSQL** | Database queries and schema |
| **SQLite** | Local database operations |
| **Filesystem** | Enhanced file operations |
| **Memory** | Persistent knowledge storage |
| **Brave Search** | Web search integration |
| **Slack** | Team messaging |
| **Puppeteer** | Browser automation |

### Building a Custom MCP Server (Python)

```python
from mcp.server import Server
from mcp.server.stdio import stdio_server

app = Server("my-server")

@app.tool()
async def get_weather(location: str) -> str:
    """Get weather for a location"""
    return f"Weather in {location}: Sunny, 72°F"

async def main():
    async with stdio_server() as (read, write):
        await app.run(read, write)

if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
```

### Building a Custom MCP Server (TypeScript)

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({ name: "my-server", version: "1.0.0" });

server.tool(
  "search_code",
  "Search codebase for a pattern",
  { pattern: { type: "string" } },
  async ({ pattern }) => {
    // Implementation here
    return { content: [{ type: "text", text: "results" }] };
  }
);

const transport = new StdioServerTransport();
server.connect(transport);
```

---

# Part III: Mastery

---

## Chapter 7: Skills & Automation

### What Are Skills?

Skills are custom, reusable slash commands stored as markdown files in `.claude/commands/`. They extend Claude Code with specialized prompts for common tasks.

```
.claude/commands/
├── review.md          → /review
├── test-fix.md        → /test-fix
├── deploy.md          → /deploy
└── create-component.md → /create-component
```

### Creating Custom Skills

**Code Review Skill** (`.claude/commands/review.md`):
```markdown
Review the current git diff for:

1. **Bugs**: Logic errors, null handling issues
2. **Security**: SQL injection, XSS, hardcoded secrets
3. **Performance**: N+1 queries, memory leaks
4. **Code Quality**: DRY violations, unclear naming

Format as: CRITICAL / WARNING / SUGGESTION with file:line references.
```

**Component Generator** (`.claude/commands/create-component.md`):
```markdown
Create a new React component named: $ARGUMENTS

1. Create src/components/$ARGUMENTS/$ARGUMENTS.tsx
2. Create src/components/$ARGUMENTS/$ARGUMENTS.test.tsx
3. Use TypeScript with proper interfaces
4. Follow existing component patterns
```

### The $ARGUMENTS Variable

Skills accept arguments via the `$ARGUMENTS` placeholder:
```
/create-component UserProfile  →  $ARGUMENTS = "UserProfile"
```

### Project-Level vs User-Level Skills

- **Project skills**: `.claude/commands/` (shared with team via git)
- **User skills**: `~/.claude/commands/` (personal, all projects)

### CI/CD Integration

```yaml
# .github/workflows/claude-review.yml
name: Claude Code Review
on: pull_request
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm install -g @anthropic-ai/claude-code
      - run: claude -p "Review the PR changes for bugs and security issues"
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

---

## Chapter 8: Hooks & Custom Workflows

### What Are Hooks?

Hooks are shell commands that execute in response to Claude Code events — like git hooks, but for Claude Code tool calls.

### Hook Types

- **PreToolExecution**: Runs BEFORE a tool executes (can block it)
- **PostToolExecution**: Runs AFTER a tool completes
- **UserPromptSubmit**: Runs when the user submits a prompt
- **Notification**: Runs when Claude Code sends notifications

### Configuring Hooks

In `.claude/settings.json`:
```json
{
  "hooks": {
    "PreToolExecution": [{
      "matcher": "Bash",
      "hooks": [{
        "type": "command",
        "command": "if echo \"$TOOL_INPUT\" | grep -qE 'rm -rf|DROP TABLE'; then echo 'BLOCKED' >&2; exit 1; fi"
      }]
    }],
    "PostToolExecution": [{
      "matcher": "Write|Edit",
      "hooks": [{
        "type": "command",
        "command": "npx prettier --write \"$FILE_PATH\" 2>/dev/null || true"
      }]
    }]
  }
}
```

### Practical Hook Examples

**Auto-Format**: Run Prettier after every file write
**Security Gate**: Block dangerous bash commands
**Audit Logging**: Log all tool executions
**Auto-Lint**: Run ESLint after file edits

### Workflow Automation Scripts

**Smart Commit:**
```bash
#!/bin/bash
DIFF=$(git diff --cached)
REVIEW=$(claude -p "Quick review these changes: $DIFF" --output-format text)
echo "$REVIEW"
MSG=$(claude -p "Generate commit message for: $DIFF" --output-format text)
read -p "Commit with '$MSG'? (y/n) " -n 1 -r
[[ $REPLY =~ ^[Yy]$ ]] && git commit -m "$MSG"
```

**TDD Loop:**
```bash
#!/bin/bash
# 1. RED: Write failing test
claude -p "Write a test for: $1" --dangerously-skip-permissions
# 2. GREEN: Make it pass
claude -p "Implement minimum code to pass the test" --dangerously-skip-permissions
# 3. REFACTOR: Clean up
claude -p "Refactor while keeping tests green" --dangerously-skip-permissions
```

---

## Chapter 9: Real-World Projects & Case Studies

### Project 1: Build a Full-Stack Todo App

```bash
# Step 1: Initialize
claude "Create a Next.js 14 project with TypeScript, Tailwind, Prisma, SQLite"

# Step 2: Database schema
claude "Create Prisma schema for todos with title, description, completed, priority, categories"

# Step 3: API routes
claude "Create CRUD API routes for todos with zod validation"

# Step 4: Build UI
claude "Create the todo app UI with add, edit, delete, filter, and sort"

# Step 5: Tests
claude "Write comprehensive tests for API routes and components"
```

### Project 2: Build a CLI Tool

```bash
claude "Build a CLI todo manager with Commander.js and TypeScript:
- todo add 'task' --priority high
- todo list [--filter completed|pending]
- todo done <id>
- todo stats
Store in ~/.todos.json, use chalk for colors"
```

### Project 3: REST API with Authentication

```bash
claude "Create an Express.js REST API with:
1. TypeScript, Prisma, PostgreSQL
2. JWT auth with refresh tokens, bcrypt
3. User registration, login, profile
4. RBAC (admin, user, moderator)
5. Zod validation, centralized error handling
6. Jest + Supertest tests"
```

### Project 4: Refactor Legacy Code

```bash
# Analyze
claude "Analyze this codebase: tech stack, architecture, issues, modernization opportunities"

# Plan
claude "Create migration plan: JS→TS, callbacks→async/await, add error handling, add tests"

# Execute incrementally
claude "Convert utility functions to TypeScript first (lowest risk)"
```

### Project 5: AI-Powered Application

```bash
claude "Create an AI chatbot with:
1. React chat UI
2. Node.js/Express backend
3. Claude API integration
4. RAG: document upload, chunking, embedding, retrieval
5. Multi-turn conversation with source citations"
```

---

# Part IV: Expert-Level

---

## Chapter 10: Best Practices & Pro Hacks

### The Top 25 Pro Hacks

**Prompt Engineering (1-5):**
1. Use "think step by step" for complex problems
2. Provide file paths explicitly: `fix src/auth/login.ts:42`
3. Use constraints: `fix without changing the public API`
4. Reference patterns: `follow the pattern in src/users/controller.ts`
5. Be explicit about scope: `only modify handleSubmit`

**Workflow (6-10):**
6. Use `/compact` before complex tasks
7. Use `--continue` to resume sessions
8. Pipe errors: `npm test 2>&1 | claude -p "fix these"`
9. Chain: `claude -p "find bugs" && claude -p "fix them"`
10. Script with headless: `claude -p "query" --output-format json`

**CLAUDE.md (11-15):**
11. Include error handling patterns
12. List "DO NOT" rules
13. Include architecture decision records
14. Add code snippet examples
15. Document commit message format

**Context (16-20):**
16. Start with: "read CLAUDE.md first"
17. Provide error messages verbatim
18. Include test output when debugging
19. Use "explain your reasoning"
20. Monitor spending with `/cost`

**Advanced (21-25):**
21. Create project-specific slash commands
22. Use sub-agents for parallel exploration
23. Set up MCP servers for database/API access
24. Use hooks for auto-formatting/linting
25. Build a personal cross-project skills library

### Cost Optimization

- **Choose the right model**: Sonnet for routine tasks (~60% cheaper), Opus for complex ones
- **Use /compact proactively**: Save ~30% tokens per session
- **Craft precise prompts**: Reduce back-and-forth by ~40%
- **Set --max-turns**: Prevent runaway sessions
- **Use /clear between unrelated tasks**: Remove irrelevant context

### Security Best Practices

- Never put API keys in CLAUDE.md (use .env files)
- Review AI-generated code before committing
- Use permission settings to restrict dangerous operations
- Be careful with `--dangerously-skip-permissions`
- Audit MCP server permissions
- Don't connect Claude Code to production databases
- Use hooks to block dangerous commands
- Keep Claude Code updated

### Team Workflow

- Standardize CLAUDE.md across the team (commit to git)
- Share custom skills via version control
- Create team-specific review and deploy skills
- Document AI-assisted workflow guidelines
- Always human-review AI-generated code
- Train team members on effective prompting

### Common Pitfalls

| Pitfall | Solution |
|---------|----------|
| Vague prompts | Be specific — files, functions, expected behavior |
| Context overflow | Use /compact regularly, break into smaller tasks |
| Over-trusting output | Always review code, run tests |
| Ignoring test failures | Fix tests before moving on |
| Not using CLAUDE.md | Create and maintain project context |
| One massive prompt | Break into iterative steps |
| Not reading errors | Paste exact error messages |
| Fighting the AI | Try different approach or /clear |

---

# Appendices

---

## Appendix A: Complete Command Reference

### CLI Commands

```bash
claude                          # Start interactive session
claude "prompt"                 # Interactive with initial prompt
claude -p "prompt"              # Non-interactive (print) mode
claude -c                       # Continue last conversation
claude --resume                 # Resume a conversation
claude --model sonnet           # Select model
claude --output-format json     # JSON output
claude --output-format text     # Text output
claude --verbose                # Verbose logging
claude --max-turns 10           # Limit agent turns
claude --dangerously-skip-permissions  # Skip prompts (CI/CD)
claude --version                # Show version
claude --help                   # Show help

claude config set model sonnet  # Set default model
claude mcp add <name> -- <cmd>  # Add MCP server
claude mcp list                 # List MCP servers
claude mcp remove <name>        # Remove MCP server
```

### Slash Commands

```
/help           Show help
/init           Generate CLAUDE.md
/compact        Compress context
/clear          Clear conversation
/cost           Token usage and costs
/model          Switch model
/permissions    Manage permissions
/memory         View/edit CLAUDE.md
/bug            Report a bug
/quit           Exit
```

### Piping Patterns

```bash
cat file | claude -p "analyze"              # Pipe file content
git diff | claude -p "review"               # Pipe git diff
npm test 2>&1 | claude -p "fix failures"    # Pipe test output
claude -p "query" --output-format json | jq # Pipe JSON output
```

---

## Appendix B: CLAUDE.md Templates

### Basic Template

```markdown
# Project Name

## Commands
- Build: `npm run build`
- Test: `npm test`
- Lint: `npm run lint`

## Code Style
- TypeScript strict mode
- Functional components
- Named exports
```

### Intermediate Template

```markdown
# Project Name

## Architecture
- Frontend: React + TypeScript in /src
- Backend: Node.js + Express in /server
- Database: PostgreSQL with Prisma

## Commands
- Dev: `npm run dev`
- Build: `npm run build`
- Test: `npm test`
- Lint: `npm run lint`
- Migrate: `npx prisma migrate dev`

## Code Style
- Controller → Service → Repository pattern
- Zod for validation
- Custom AppError class for errors
- Conventional commits: type(scope): description

## DO NOT
- Use `any` type
- Access database from controllers
- Skip tests for new features
- Use console.log (use logger service)
```

### Advanced Template

```markdown
# Project Name

## Architecture
[Detailed architecture description with diagrams]

## Commands
[Complete command reference]

## Code Patterns
[Error handling, API responses, testing patterns with code examples]

## DO NOT
[Comprehensive list of anti-patterns]

## Git Conventions
[Branch naming, commit format, PR process]

## Security
[Authentication, authorization, input validation requirements]
```

---

## Appendix C: Resources & Community

### Newsletters
- **THE CODE** — Daily pro-hacks for Claude Code (160K+ engineers)
- **JP's Newsletter** — Claude Code tips and tutorials
- **Joe Njenga** — Engineering with AI

### Courses
- Claude Code: A Highly Agentic Coding Assistant
- Claude Code in Action
- Claude Code for Everyone
- Claude Code: Software Engineering with AI Agents

### GitHub Repositories
- **claude-code-cheat-sheet** — Quick reference commands
- **claude-code-template** — Starter template
- **awesome-claude-skills** — Community skills collection
- **awesome-claude-code-subagents** — Sub-agent patterns
- **awesome-mcp-servers** — MCP server directory
- **claude-code-workflows** — Workflow examples
- **vibe-coding-playbook** — Rapid prototyping guide

### YouTube
- Claude Code Setup and Installation
- Claude Code is crazy good in 2026
- My Claude Code Workflow for 2026
- Claude Code Skills: Automate Everything
- Build with Multiple AI Agents using Claude Code

### Creators to Follow
- Ray Amjad, Joe Njenga, Daniel Avila, Alex Finn, Thariq, Boris Cherny

---

## Appendix D: Glossary

| Term | Definition |
|------|-----------|
| **Agentic Coding** | AI that autonomously plans, executes, and iterates on code — not just suggests |
| **Agent Loop** | The cycle of Think → Plan → Execute → Verify → Iterate |
| **CLAUDE.md** | Markdown file providing persistent project context to Claude Code |
| **Claude Code** | Anthropic's agentic CLI tool for software engineering |
| **Context Window** | The maximum amount of text (tokens) Claude can process in one session |
| **Headless Mode** | Non-interactive mode (`-p` flag) for scripts and CI/CD |
| **Hooks** | Shell commands that execute in response to Claude Code events |
| **MCP** | Model Context Protocol — open standard for connecting AI to external tools |
| **MCP Server** | A service that provides tools, resources, or prompts via the MCP protocol |
| **Slash Commands** | Special commands prefixed with / (e.g., /help, /compact, /init) |
| **Skills** | Custom slash commands stored as markdown files in .claude/commands/ |
| **Sub-agents** | Child agent instances spawned for parallel or specialized tasks |
| **Token** | A unit of text (roughly 4 characters) used to measure AI input/output |
| **Tool Use** | Claude Code's ability to call tools (Read, Write, Bash, etc.) |
| **/compact** | Slash command that compresses conversation history to save context |
| **/init** | Slash command that auto-generates CLAUDE.md for a project |
| **$ARGUMENTS** | Placeholder in skills that gets replaced with user-provided arguments |
| **Vibe Coding** | Rapid, intuition-driven development style enhanced by AI agents |

---

*The Complete Claude Code Book — Version 1.0*

*Built with Claude Code, for Claude Code users.*
