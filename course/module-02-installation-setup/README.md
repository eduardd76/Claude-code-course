# Module 2: Installation & Setup

> **Course:** Claude Code — From Beginner to Expert
> **Module:** 2 of 10
> **Estimated Time:** 45-60 minutes
> **Difficulty:** Beginner

---

## Learning Objectives

By the end of this module, you will be able to:

- Install Claude Code on any supported platform (macOS, Linux, Windows via WSL)
- Configure API keys and authenticate using either an Anthropic API key or a Claude Pro/Max subscription
- Set up a `CLAUDE.md` file to give Claude persistent project context
- Configure permissions and trust settings for a secure, productive workflow
- Understand the `.claude/` directory structure and how project-level settings work

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Installation Methods](#2-installation-methods)
3. [Authentication & API Setup](#3-authentication--api-setup)
4. [First Run Walkthrough](#4-first-run-walkthrough)
5. [The CLAUDE.md File — Your Project Memory](#5-the-claudemd-file--your-project-memory)
6. [The .claude/ Directory](#6-the-claude-directory)
7. [Permission & Trust Configuration](#7-permission--trust-configuration)
8. [IDE Integration](#8-ide-integration)
9. [Configuration Options](#9-configuration-options)
10. [Practical Exercises](#10-practical-exercises)
11. [Key Takeaways](#11-key-takeaways)
12. [Next Module](#12-next-module)

---

## 1. Prerequisites

Before installing Claude Code, make sure your environment meets these requirements:

### Required

| Requirement | Details |
|---|---|
| **Node.js** | Version 18 or higher. Check with `node --version`. Download from [nodejs.org](https://nodejs.org) if needed. |
| **Anthropic API Key** | Obtain one from [console.anthropic.com](https://console.anthropic.com), **or** have an active Claude Pro/Max subscription for OAuth-based login. |
| **Terminal / Shell** | Access to a terminal emulator running bash, zsh, fish, or PowerShell. |

### Recommended

| Recommendation | Why |
|---|---|
| **Git** | Claude Code works best inside Git repositories. It uses git context to understand your project and can create commits on your behalf. |
| **A code editor / IDE** | VS Code, JetBrains, Cursor, or any editor you prefer — Claude Code complements your existing workflow. |

### Supported Operating Systems

- **macOS** (Intel and Apple Silicon) — fully supported
- **Linux** (Ubuntu, Debian, Fedora, Arch, etc.) — fully supported
- **Windows** — supported via WSL (Windows Subsystem for Linux). Native Windows support is not available; you must run Claude Code inside a WSL terminal.

> **Tip:** If you are on Windows, install WSL 2 first by running `wsl --install` in an elevated PowerShell prompt, then install Node.js inside your WSL distribution.

---

## 2. Installation Methods

### Method 1: Global Install via npm (Recommended)

This is the most common approach. It installs Claude Code as a globally available CLI tool.

```bash
# Install globally
npm install -g @anthropic-ai/claude-code

# Verify the installation succeeded
claude --version

# You should see output like: claude-code v1.x.x
```

To update to the latest version later:

```bash
npm update -g @anthropic-ai/claude-code
```

### Method 2: Run Without Installing via npx

If you want to try Claude Code without a global install, or you always want to run the latest version:

```bash
npx @anthropic-ai/claude-code
```

This downloads and runs Claude Code in a single command. The downside is a slight startup delay each time as npx resolves the package.

### Method 3: Homebrew (macOS)

If a Homebrew formula is available, you can install via:

```bash
brew install claude-code
```

> **Note:** Check the official Claude Code documentation for the latest Homebrew availability. The npm method is always guaranteed to work.

### Troubleshooting Installation Issues

| Problem | Solution |
|---|---|
| `npm: command not found` | Install Node.js from [nodejs.org](https://nodejs.org). It includes npm. |
| Permission errors on `npm install -g` | Run with `sudo npm install -g @anthropic-ai/claude-code` on macOS/Linux, or better yet, [fix your npm permissions](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally). |
| Node.js version too old | Run `node --version`. If below 18, upgrade Node.js. Use [nvm](https://github.com/nvm-sh/nvm) for easy version management: `nvm install 18 && nvm use 18`. |
| `claude: command not found` after install | Your npm global bin directory may not be in your PATH. Run `npm bin -g` to find it, then add that directory to your PATH. |
| WSL-specific issues | Make sure you are running the install command inside your WSL terminal, not in native Windows PowerShell. |

---

## 3. Authentication & API Setup

Claude Code needs to authenticate with Anthropic's API before it can do anything. There are two primary methods.

### Option A: Anthropic API Key (Direct API Access)

This is the standard method. You create an API key in the Anthropic Console and provide it to Claude Code via an environment variable.

**Step 1:** Get your API key from [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys).

**Step 2:** Set the environment variable in your current terminal session:

```bash
export ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
```

**Step 3:** For persistence across terminal sessions, add the export to your shell profile:

```bash
# For bash users
echo 'export ANTHROPIC_API_KEY=sk-ant-api03-your-key-here' >> ~/.bashrc
source ~/.bashrc

# For zsh users (default on modern macOS)
echo 'export ANTHROPIC_API_KEY=sk-ant-api03-your-key-here' >> ~/.zshrc
source ~/.zshrc

# For fish users
set -Ux ANTHROPIC_API_KEY sk-ant-api03-your-key-here
```

> **Security Warning:** Never commit your API key to version control. Never paste it into files that are tracked by Git. Treat it like a password.

### Option B: Claude Pro/Max Subscription (OAuth Flow)

If you have a Claude Pro or Claude Max subscription, you can authenticate via an OAuth browser flow instead of an API key.

```bash
# Simply run claude without setting an API key
claude

# Claude Code will detect that no API key is set and prompt you
# to log in via your browser. Follow the on-screen instructions.
```

The OAuth flow will:
1. Open your default browser to the Anthropic login page
2. Ask you to authorize Claude Code
3. Store the authentication token locally so you do not need to re-authenticate each session

### Option C: Third-Party API Providers

Claude Code also supports routing requests through third-party providers:

```bash
# Amazon Bedrock
export CLAUDE_CODE_USE_BEDROCK=1
export AWS_REGION=us-east-1

# Google Vertex AI
export CLAUDE_CODE_USE_VERTEX=1
export CLOUD_ML_REGION=us-central1
export ANTHROPIC_VERTEX_PROJECT_ID=your-project-id
```

### Verifying Your Authentication

After setting up authentication, verify it works:

```bash
# Start Claude Code
claude

# If authentication is valid, you will see the interactive prompt.
# If not, you will see an error with instructions.
```

---

## 4. First Run Walkthrough

Now that Claude Code is installed and authenticated, let us walk through your first session.

### Starting Claude Code

```bash
# Navigate to a project directory (Claude Code works best inside a project)
cd ~/my-project

# Start the interactive session
claude
```

### What You Will See

When Claude Code starts for the first time, you will encounter:

1. **The Welcome Screen** — A brief introduction showing the version and basic usage hints.
2. **A Permission Prompt** — Claude Code will ask for permission to read your project files. This is part of the trust and safety system (covered in Section 7).
3. **The Interactive Prompt** — A command-line prompt where you type natural-language requests.

```
╭──────────────────────────────────────╮
│ Claude Code v1.x.x                   │
│                                      │
│ Type your request and press Enter.   │
│ Type /help for available commands.   │
╰──────────────────────────────────────╯

>
```

### Your First Interaction

Try these starter prompts to get a feel for Claude Code:

```
> What files are in this project and what does it do?
```

Claude Code will scan your project structure, read key files, and give you a summary.

```
> Explain the architecture of this codebase
```

Claude will explore your source tree and describe how the pieces fit together.

```
> Find any TODO comments in the code
```

Claude will search through your files and report what it finds.

### Understanding the Permission System

During your first interaction, Claude Code will ask for permission before performing certain actions:

```
Claude wants to run: cat package.json
Allow? (y/n/always)
```

- **y** — Allow this one time
- **n** — Deny this action
- **always** — Allow this tool for the rest of the session

This permission system is a core safety feature. You remain in control of what Claude Code can read, write, and execute. We cover this in depth in Section 7.

### Tips for Your First Session

- **Start in a Git repository.** Claude Code leverages Git context to understand your project better.
- **Ask broad questions first.** Let Claude explore and orient itself before giving specific tasks.
- **Watch what tools it uses.** Notice when Claude reads files, runs commands, or writes code. This helps you build an intuition for how it operates.
- **Do not worry about mistakes.** If Claude does something you did not want, you can undo. Git makes this safe.

---

## 5. The CLAUDE.md File — Your Project Memory

### What is CLAUDE.md?

`CLAUDE.md` is a special Markdown file that Claude Code reads automatically at the start of every session. Think of it as a persistent briefing document that tells Claude everything it needs to know about your project.

Without a `CLAUDE.md`, Claude Code starts every session with zero context and must rediscover your project's structure, conventions, and tooling from scratch. With a `CLAUDE.md`, it hits the ground running.

### Why It Matters

| Without CLAUDE.md | With CLAUDE.md |
|---|---|
| Claude must explore your project every time | Claude immediately knows your architecture |
| May use wrong build commands | Knows your exact build/test/lint commands |
| May not follow your code style | Follows your documented conventions |
| Needs to be told about key files repeatedly | Already knows where everything is |

### Where to Place It

Place `CLAUDE.md` in your **project root directory** (the same directory where you run `claude`).

Claude Code also supports a hierarchy of `CLAUDE.md` files:

| Location | Scope | Purpose |
|---|---|---|
| `~/CLAUDE.md` | Global (all projects) | Your personal preferences that apply everywhere |
| `./CLAUDE.md` | Project root | Project-specific context (most common) |
| `./src/CLAUDE.md` | Subdirectory | Context specific to that part of the codebase |

When multiple `CLAUDE.md` files exist, Claude merges them, with more specific files taking precedence.

### What to Include

A good `CLAUDE.md` covers these areas:

1. **Project description and architecture** — What the project is and how it is structured
2. **Build, test, and lint commands** — The exact commands Claude should use
3. **Code style preferences** — Your conventions and standards
4. **Important file paths** — Key directories and configuration files
5. **Team conventions** — Naming patterns, branching strategy, PR guidelines
6. **Common pitfalls** — Things that frequently trip people (or AI) up

### Example CLAUDE.md

```markdown
# Project: My Web App

## Overview
A full-stack web application for managing team tasks. Monorepo structure
with separate frontend and backend packages.

## Architecture
- Frontend: React 18 + TypeScript in /src/client
- Backend: Node.js + Express in /src/server
- Database: PostgreSQL with Prisma ORM
- Auth: JWT-based authentication
- Deployment: Docker containers on AWS ECS

## Commands
- Install dependencies: `npm install`
- Build: `npm run build`
- Test (all): `npm test`
- Test (single file): `npm test -- path/to/test`
- Lint: `npm run lint`
- Lint fix: `npm run lint:fix`
- Dev server: `npm run dev`
- Database migrations: `npx prisma migrate dev`

## Code Style
- Use TypeScript strict mode everywhere
- Prefer functional React components with hooks
- Use named exports (not default exports)
- File naming: kebab-case for files, PascalCase for components
- Always add JSDoc comments to public functions
- Error handling: use custom AppError class from /src/shared/errors.ts

## Important Paths
- API routes: /src/server/routes/
- React components: /src/client/components/
- Database models: /prisma/schema.prisma
- Shared types: /src/shared/types/
- Test fixtures: /tests/fixtures/

## Conventions
- All PRs must have tests
- Commit messages follow Conventional Commits (feat:, fix:, docs:, etc.)
- Never commit directly to main — always use feature branches
- Environment variables go in .env.local (never committed)

## Gotchas
- The test database must be running before tests will pass: `docker compose up db-test -d`
- The /legacy directory uses JavaScript (not TypeScript) — do not convert it
- Import paths use the @/ alias mapped to /src
```

### Using /init to Auto-Generate CLAUDE.md

Claude Code can generate a `CLAUDE.md` for you by analyzing your project:

```
> /init
```

The `/init` command will:
1. Scan your project structure
2. Read key configuration files (package.json, tsconfig.json, etc.)
3. Identify build tools, test frameworks, and linters
4. Generate a `CLAUDE.md` tailored to your project

> **Tip:** Always review and edit the generated `CLAUDE.md`. You know your project better than any automated tool. Add team conventions, gotchas, and preferences that cannot be inferred from code alone.

---

## 6. The .claude/ Directory

When you use Claude Code in a project, it may create a `.claude/` directory to store local configuration and custom commands.

### Directory Structure

```
.claude/
  settings.json        # Project-level settings and permissions
  commands/            # Custom slash commands (project-specific)
    my-command.md      # A custom command template
```

There is also a user-level configuration directory:

```
~/.claude/
  settings.json        # Global user settings (apply to all projects)
  commands/            # Global custom slash commands
```

### .claude/settings.json

This file stores project-level configuration, including permission rules and tool settings.

```json
{
  "permissions": {
    "allow": [
      "Read",
      "Glob",
      "Grep"
    ],
    "deny": []
  },
  "allowedTools": [
    "bash(npm test)",
    "bash(npm run lint)"
  ]
}
```

### .claude/commands/ — Custom Slash Commands

You can create reusable prompt templates as custom slash commands. Each command is a Markdown file in the `commands/` directory.

Example: `.claude/commands/review.md`

```markdown
Review the following code for:
1. Security vulnerabilities
2. Performance issues
3. Code style violations
4. Missing error handling

Focus on files changed in the most recent commit.
```

You can then run this command in Claude Code with:

```
> /project:review
```

### Settings Hierarchy

Claude Code merges settings from multiple levels:

| Level | Location | Scope |
|---|---|---|
| **Enterprise** | Managed policy | Organization-wide rules (if applicable) |
| **User** | `~/.claude/settings.json` | Your personal defaults across all projects |
| **Project** | `.claude/settings.json` | Shared team settings (commit to Git) |
| **Local** | `.claude/settings.local.json` | Your personal overrides for this project (do not commit) |

More specific settings override more general ones. This lets teams share a baseline configuration while allowing individual developers to customize their experience.

---

## 7. Permission & Trust Configuration

Claude Code's permission system ensures you stay in control of what the AI can do on your machine.

### Permission Levels

Every tool in Claude Code operates under one of three permission states:

| Level | Behavior | Use When |
|---|---|---|
| **Ask** | Claude requests permission each time before using the tool | Default for most tools. Good for cautious exploration. |
| **Allow** | The tool runs without prompting | You trust this tool and do not want interruptions. |
| **Deny** | The tool is blocked entirely | You want to prevent certain actions (e.g., no internet access). |

### Configuring Permissions

You can set permissions interactively during a session or pre-configure them in `settings.json`.

**Interactive (during a session):**
When Claude requests permission, respond with:
- `y` — Allow once
- `n` — Deny once
- `always` — Allow for the rest of the session

**In settings.json:**

```json
{
  "permissions": {
    "allow": [
      "Read",
      "Glob",
      "Grep",
      "Write"
    ],
    "deny": [
      "Bash"
    ]
  }
}
```

### The allowedTools Configuration

For more granular control, use `allowedTools` to allow specific commands while keeping the general tool restricted:

```json
{
  "allowedTools": [
    "bash(npm test)",
    "bash(npm run build)",
    "bash(npm run lint)",
    "bash(git status)",
    "bash(git diff)"
  ]
}
```

This allows Claude to run those specific bash commands without prompting, while still asking for permission for any other bash command.

### The --dangerously-skip-permissions Flag

```bash
claude --dangerously-skip-permissions
```

This flag disables **all** permission checks. Claude Code will read, write, and execute anything without asking.

> **When to use it:**
> - In CI/CD pipelines where no human is present to approve prompts
> - In disposable environments (Docker containers, VMs) where damage is not a concern
> - During automated scripting where you have pre-validated the commands
>
> **When NOT to use it:**
> - On your local development machine with important files
> - On production systems
> - When running untrusted prompts or commands
> - Ever, if you are not 100% sure about what Claude will do

### Security Best Practices

1. **Start with the default (ask) permissions.** Only allow tools after you have built confidence in Claude's behavior for your project.
2. **Use allowedTools for specific commands** rather than broadly allowing all Bash execution.
3. **Review changes before accepting.** Claude Code shows you diffs before writing files — read them.
4. **Work in a Git repository.** This gives you an undo mechanism (`git checkout .`) if Claude makes an unwanted change.
5. **Never put API keys or secrets in CLAUDE.md.** Claude Code reads this file automatically, and it is often committed to Git.
6. **Use `.claude/settings.local.json` for personal overrides** and add it to `.gitignore` so personal trust settings are not pushed to the team.

---

## 8. IDE Integration

Claude Code is a CLI tool, but it integrates well with popular editors and IDEs.

### VS Code Extension

An official VS Code extension is available that embeds Claude Code directly into the editor.

**Installation:**

1. Open VS Code
2. Go to the Extensions panel (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Search for "Claude Code"
4. Click Install

**Features:**
- Inline chat with Claude inside VS Code
- Code actions and suggestions
- Terminal integration for running Claude Code commands
- Access to file context without leaving the editor

### JetBrains Plugin

A JetBrains plugin provides Claude Code integration for IntelliJ IDEA, WebStorm, PyCharm, and other JetBrains IDEs.

**Installation:**

1. Open your JetBrains IDE
2. Go to Settings > Plugins
3. Search for "Claude Code"
4. Click Install and restart

### Running Claude Code Alongside Your IDE

Even without a dedicated extension, Claude Code works beautifully in a split-terminal setup:

```
+-----------------------------+-----------------------------+
|                             |                             |
|   Your IDE / Editor         |   Terminal with Claude Code |
|                             |                             |
|   (edit files, browse code) |   (ask questions, run tasks)|
|                             |                             |
+-----------------------------+-----------------------------+
```

**Tips for this workflow:**

- **Use your IDE's integrated terminal** to run Claude Code. This keeps everything in one window.
- **Let Claude edit, then review in your IDE.** Your editor will detect file changes and show diffs.
- **Use Git integration in your IDE** to review and selectively stage Claude's changes.
- **Keep Claude Code in one terminal tab** and your build/test processes in another.

### Terminal Integration Tips

- **tmux / screen:** Use terminal multiplexers to keep Claude Code running in a persistent session.
- **Tab completion:** Claude Code supports shell completions. Run `claude --help` to see setup instructions.
- **Aliases:** Create a short alias for convenience:
  ```bash
  alias cc="claude"
  ```
- **Directory-aware startup:** Add a shell function to always start Claude in the project root:
  ```bash
  function ccp() {
    cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)" && claude
  }
  ```

---

## 9. Configuration Options

Claude Code accepts a variety of command-line flags and configuration options.

### Common Flags

| Flag | Description | Example |
|---|---|---|
| `--model` | Choose which Claude model to use | `claude --model claude-sonnet-4-20250514` |
| `--output-format` | Set output format (text, json, stream-json) | `claude --output-format json` |
| `--verbose` | Enable verbose logging for debugging | `claude --verbose` |
| `--max-turns` | Limit the number of agentic turns | `claude --max-turns 10` |
| `--system-prompt` | Provide an additional system prompt | `claude --system-prompt "Always respond in Spanish"` |
| `--allowedTools` | Specify which tools are permitted | `claude --allowedTools "Read,Write,Glob"` |
| `--dangerously-skip-permissions` | Disable all permission checks | See Section 7 |
| `--help` | Show all available options | `claude --help` |

### Non-Interactive (Headless) Mode

You can pass a prompt directly without entering the interactive session:

```bash
# Single prompt, get response, exit
claude -p "Explain what this project does"

# Pipe input to Claude
cat error.log | claude -p "What caused this error?"

# Use in scripts
RESULT=$(claude -p "Generate a UUID" --output-format json)
```

### Model Selection

Claude Code defaults to the most capable available model, but you can choose:

```bash
# Use a specific model
claude --model claude-sonnet-4-20250514

# The default is typically Claude Sonnet for optimal speed/quality balance
# Claude Opus is available for more complex tasks
```

### Setting Defaults

Rather than passing flags every time, you can set defaults via environment variables:

```bash
# Set default model
export CLAUDE_MODEL=claude-sonnet-4-20250514

# Set default output format
export CLAUDE_OUTPUT_FORMAT=json
```

### The /config Command

Inside an interactive session, use the `/config` command to view and change settings:

```
> /config

Current configuration:
  Model: claude-sonnet-4-20250514
  Output format: text
  Verbose: false
  ...
```

---

## 10. Practical Exercises

### Exercise 1: Install Claude Code and Verify

**Objective:** Get Claude Code running on your machine.

**Steps:**

1. Verify Node.js is installed and meets the version requirement:
   ```bash
   node --version
   # Must be 18.0.0 or higher
   ```

2. Install Claude Code globally:
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```

3. Verify the installation:
   ```bash
   claude --version
   ```

4. Set up authentication (choose one):
   ```bash
   # Option A: API Key
   export ANTHROPIC_API_KEY=your-key-here

   # Option B: OAuth (just run claude and follow the browser prompts)
   claude
   ```

5. Start Claude Code in any directory and ask it a simple question:
   ```bash
   claude
   > What is 2 + 2?
   ```

**Success Criteria:** Claude responds to your question without errors.

---

### Exercise 2: Create a CLAUDE.md for an Existing Project

**Objective:** Write a `CLAUDE.md` file that gives Claude deep context about one of your projects.

**Steps:**

1. Navigate to an existing project of yours (or clone a sample project):
   ```bash
   cd ~/your-project
   ```

2. Start Claude Code and use `/init` to generate a starting point:
   ```bash
   claude
   > /init
   ```

3. Review the generated `CLAUDE.md` and enhance it with:
   - Your preferred code style and conventions
   - Any "gotchas" a new developer (or AI) would need to know
   - Specific build, test, and deployment commands
   - Key file paths and their purposes

4. Test your `CLAUDE.md` by restarting Claude Code and asking:
   ```
   > What are the build commands for this project?
   > What code style should you follow?
   > Describe the architecture of this project.
   ```

**Success Criteria:** Claude answers these questions accurately using information from your `CLAUDE.md` without needing to scan your project.

---

### Exercise 3: Configure Permissions for Your Workflow

**Objective:** Set up a permission configuration that balances productivity with safety.

**Steps:**

1. Create a `.claude/settings.json` file in your project:
   ```bash
   mkdir -p .claude
   ```

2. Define permissions that match your comfort level. Start with this template and adjust:
   ```json
   {
     "permissions": {
       "allow": [
         "Read",
         "Glob",
         "Grep"
       ],
       "deny": []
     },
     "allowedTools": [
       "bash(npm test)",
       "bash(npm run lint)",
       "bash(npm run build)",
       "bash(git status)",
       "bash(git diff)",
       "bash(git log --oneline -20)"
     ]
   }
   ```

3. Start a Claude Code session and verify:
   - Claude can read files without prompting
   - Claude can run the allowed bash commands without prompting
   - Claude asks permission for any other bash command
   - Claude asks permission before writing/editing files

4. Adjust the configuration until you find the right balance for your workflow. Consider:
   - Do you want Claude to write files without asking? (Add `"Write"` to `allow`)
   - Are there commands Claude should never run? (Add them to `deny`)
   - What bash commands do you run most often? (Add them to `allowedTools`)

**Success Criteria:** Claude operates within your configured permissions, asking only when appropriate.

---

## 11. Key Takeaways

1. **Installation is simple** — a single `npm install -g @anthropic-ai/claude-code` gets you started. Node.js 18+ is the only hard requirement.

2. **Authentication has two paths** — use an API key for direct access, or use a Claude Pro/Max subscription for OAuth-based login. Both work equally well.

3. **CLAUDE.md is your most powerful configuration tool.** A well-written `CLAUDE.md` dramatically improves Claude's effectiveness by eliminating repeated context-setting and ensuring it follows your project's conventions.

4. **The permission system keeps you in control.** Start with the defaults (ask for everything), then gradually allow tools as you build confidence. Use `allowedTools` for granular bash command control.

5. **The `.claude/` directory holds your configuration.** Use `settings.json` for shared team settings and `settings.local.json` for personal preferences.

6. **Claude Code works anywhere you have a terminal** — standalone, inside your IDE, in tmux sessions, or in CI/CD pipelines. Choose the workflow that fits you best.

---

## 12. Next Module

You are now set up and ready to use Claude Code productively. In the next module, we dive into the commands and interactions that form the core of daily Claude Code usage.

**[Module 3: Core Commands & Interactions -->](../module-03-core-commands/README.md)**

---

<div align="center">

**[<-- Module 1: Introduction](../module-01-introduction/README.md)** | **[Course Home](../../README.md)** | **[Module 3: Core Commands -->](../module-03-core-commands/README.md)**

</div>
