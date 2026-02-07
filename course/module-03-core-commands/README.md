# Module 3: Core Commands & Workflows

> **Course:** Claude Code from Zero to Mastery | **Module 3 of 10**
> **Prerequisites:** Module 2 (Installation & Setup) completed, Claude Code installed and configured
> **Estimated Time:** 90 minutes

---

## Learning Objectives

By the end of this module, you will be able to:

- Master all Claude Code CLI commands and flags
- Switch confidently between interactive and non-interactive modes
- Use slash commands to control your session efficiently
- Build effective daily workflows that accelerate your development process
- Manage context strategically to get the best results from Claude Code

---

## Table of Contents

1. [Interactive Mode (Default)](#1-interactive-mode-default)
2. [Non-Interactive / Headless Mode](#2-non-interactive--headless-mode)
3. [Essential Slash Commands](#3-essential-slash-commands)
4. [Command-Line Flags Reference](#4-command-line-flags-reference)
5. [Working with Files](#5-working-with-files)
6. [Working with Git](#6-working-with-git)
7. [Working with Tests](#7-working-with-tests)
8. [Context Management](#8-context-management)
9. [Daily Workflow Patterns](#9-daily-workflow-patterns)
10. [Practical Exercises](#10-practical-exercises)
11. [Key Takeaways](#11-key-takeaways)
12. [Next Module](#12-next-module)

---

## 1. Interactive Mode (Default)

Interactive mode is the primary way most developers use Claude Code. It opens a persistent conversation in your terminal where you can chat back and forth with Claude, much like a pair-programming partner sitting next to you.

### Starting a Session

```bash
# Start a fresh interactive session in the current directory
claude

# Start with an initial prompt — Claude begins working immediately
claude "explain this project structure"

# Start with a specific model
claude --model sonnet
```

When you run `claude` with no arguments, you enter an interactive REPL (Read-Eval-Print Loop). Claude reads your current directory, and you can type natural language prompts to ask it to read code, write code, run commands, and more.

### Resuming Conversations

One of the most powerful features of interactive mode is the ability to pick up where you left off:

```bash
# Resume the most recent conversation in this directory
claude --continue
claude -c

# Resume and immediately send a follow-up prompt
claude -c "now add error handling to that function"

# Browse and select from past conversations
claude --resume
```

**When to use `--continue`:** You stepped away, restarted your terminal, or want to keep building on what Claude already knows about your current task.

**When to use `--resume`:** You want to go back to a specific older conversation, not necessarily the last one. Claude will show you a list of recent conversations to pick from.

### Interactive Mode Tips

- Claude can see the files in your working directory and subdirectories.
- You do not need to manually paste code into the prompt. Just tell Claude which file to look at.
- Each message builds on the conversation history, so Claude remembers what you discussed earlier.
- If the conversation gets long and responses slow down, use `/compact` to compress the history (covered in Section 3).

---

## 2. Non-Interactive / Headless Mode

Non-interactive mode (also called "print mode" or "headless mode") is designed for single-shot tasks, scripting, and CI/CD pipelines. Claude processes your prompt, prints the result, and exits. There is no ongoing conversation.

### Basic One-Shot Commands

```bash
# Ask a single question and get the answer printed to stdout
claude -p "find all TODO comments in this project"

# Analyze something specific
claude -p "what does the handleAuth function in src/auth.ts do?"

# Generate code
claude -p "write a Python script that converts CSV to JSON"
```

The `-p` flag (short for `--print`) is the key. It tells Claude Code to run in non-interactive mode.

### Piping Input

Claude Code integrates seamlessly with Unix pipes, making it a powerful addition to your command-line toolkit:

```bash
# Pipe a file into Claude for analysis
cat error.log | claude -p "analyze these errors and suggest fixes"

# Pipe command output for interpretation
git diff | claude -p "review this diff for potential issues"

# Pipe test results
npm test 2>&1 | claude -p "explain why these tests are failing"

# Pipe linter output
eslint src/ 2>&1 | claude -p "prioritize these lint warnings by severity"
```

### Output Formats

Control how Claude returns its output for downstream processing:

```bash
# Default: plain text output
claude -p "list all API endpoints"

# JSON output — great for scripting and automation
claude -p "list all API endpoints" --output-format json

# Stream JSON output as it is generated
claude -p "list all API endpoints" --output-format stream-json

# Pipe JSON output into jq for further processing
claude -p "list all exported functions in src/" --output-format json | jq '.result'
```

### CI/CD Pipeline Usage

In automated environments where no human is present to approve tool use, you need to skip permission prompts:

```bash
# Skip all permission prompts (use with caution)
claude -p "run tests and fix failures" --dangerously-skip-permissions

# Limit the number of agentic turns to prevent runaway loops
claude -p "fix the build" --dangerously-skip-permissions --max-turns 10
```

> **Warning:** The `--dangerously-skip-permissions` flag allows Claude to execute shell commands, write files, and perform other actions without asking for your approval. Only use this in sandboxed or controlled environments (Docker containers, CI runners, etc.) where unintended side effects are acceptable.

### Scripting Example

Here is a practical script that uses Claude Code in headless mode to generate a daily changelog:

```bash
#!/bin/bash
# daily-changelog.sh — Generate a human-readable changelog from recent commits

SINCE="yesterday"
CHANGELOG=$(git log --since="$SINCE" --oneline | \
  claude -p "Turn these git commits into a clean, categorized changelog with sections for Features, Fixes, and Chores. Use markdown formatting.")

echo "$CHANGELOG" > DAILY_CHANGELOG.md
echo "Changelog generated for commits since $SINCE"
```

---

## 3. Essential Slash Commands

Slash commands are typed directly into the interactive session prompt. They control the behavior of your Claude Code session itself, rather than asking Claude to perform development tasks.

### Complete Slash Command Reference

| Command | Description |
|---------|-------------|
| `/help` | Show all available commands and keyboard shortcuts |
| `/init` | Initialize a `CLAUDE.md` project memory file in the current directory |
| `/compact` | Compress the conversation history to save context window space |
| `/clear` | Clear the entire conversation history and start fresh |
| `/cost` | Display token usage and estimated costs for the current session |
| `/model` | Switch to a different Claude model mid-conversation |
| `/permissions` | View and manage tool permissions (allow/deny file edits, commands, etc.) |
| `/memory` | Open and edit the `CLAUDE.md` file for the current project |
| `/bug` | Report a bug to the Claude Code team |
| `/quit` | Exit the interactive session (Ctrl+C also works) |

### Detailed Command Breakdown

#### `/init` — Initialize Project Memory

```
> /init
```

This creates a `CLAUDE.md` file in your project root. This file acts as persistent memory that Claude reads at the start of every conversation. Use it to store:

- Project conventions and coding standards
- Architecture decisions
- Common commands (how to build, test, deploy)
- File structure explanations
- Anything you find yourself repeating to Claude

#### `/compact` — Compress Conversation

```
> /compact

# Compact with specific instructions about what to preserve
> /compact focus on the authentication refactoring work
```

When your conversation gets long, Claude's context window fills up. `/compact` summarizes the conversation so far into a condensed form, freeing up space while preserving the essential information Claude needs.

**When to use it:**
- You notice Claude starting to forget earlier parts of the conversation
- The session feels slower than usual
- You are about to start a related but different subtask

#### `/clear` — Start Fresh

```
> /clear
```

Unlike `/compact`, which preserves a summary, `/clear` wipes the slate completely. Use this when you are switching to an entirely unrelated task and the old context would only confuse things.

#### `/cost` — Monitor Usage

```
> /cost
```

Displays a breakdown of how many tokens you have used in the current session and the estimated cost. Useful for staying within budget during long sessions.

#### `/model` — Switch Models

```
> /model

# Claude will show available models to choose from
```

You might start a session with a faster model for exploration and then switch to a more capable model when you need precise, complex reasoning.

#### `/permissions` — Manage Access

```
> /permissions
```

View which tools Claude has permission to use and modify those permissions. For example, you can allow or deny:
- File read/write access
- Shell command execution
- Access to specific directories

---

## 4. Command-Line Flags Reference

This section is your cheat sheet for every major flag available when invoking `claude` from the terminal.

### Core Flags

```bash
# Run in non-interactive (print) mode
claude -p "prompt"
claude --print "prompt"

# Continue the most recent conversation
claude -c
claude --continue

# Browse and resume a past conversation
claude --resume

# Select which model to use
claude --model sonnet
claude --model opus

# Control output format (text, json, stream-json)
claude --output-format json

# Verbose output for debugging
claude --verbose

# Limit the number of agentic turns (prevents runaway loops)
claude --max-turns 10

# Skip permission prompts (for CI/CD and automation)
claude --dangerously-skip-permissions
```

### Input and Output Piping

Claude Code is a first-class Unix citizen. You can pipe data in and out:

```bash
# Pipe output to other tools
claude -p "generate a list of test cases as JSON" | jq .

# Pipe input from other commands
echo "function add(a, b) { return a + b; }" | claude -p "add TypeScript types to this function"

# Chain with other CLI tools
git log --oneline -20 | claude -p "categorize these commits" | tee commit-report.txt

# Use in shell scripts with command substitution
REVIEW=$(claude -p "review src/index.ts for bugs" --output-format json)
echo "$REVIEW"
```

### Configuration Commands

Claude Code has a built-in configuration system for persistent settings:

```bash
# View current configuration
claude config list

# Set the default model
claude config set model sonnet

# Set the editor theme
claude config set theme dark

# Set preferred shell
claude config set shell /bin/zsh

# View a specific config value
claude config get model
```

Configuration is stored per-user and persists across sessions.

### Quick Reference Table

| Flag | Short | Description |
|------|-------|-------------|
| `--print` | `-p` | Non-interactive mode |
| `--continue` | `-c` | Resume last conversation |
| `--resume` | | Browse past conversations |
| `--model` | | Select Claude model |
| `--output-format` | | Set output format (text/json/stream-json) |
| `--verbose` | | Enable verbose logging |
| `--max-turns` | | Limit number of agent turns |
| `--dangerously-skip-permissions` | | Skip all permission prompts |
| `--help` | `-h` | Show CLI help |
| `--version` | `-v` | Show version |

---

## 5. Working with Files

Claude Code can read, write, create, search, and refactor files across your entire project. You do not need to copy-paste code; just tell Claude what to do in natural language.

### Reading Files

```
> read src/index.ts and explain what it does

> what are the exports from lib/utils.js?

> summarize the structure of the config/ directory

> show me the database schema from prisma/schema.prisma
```

Claude will use its file-reading tools to open the file, read its contents, and respond with an explanation. You never need to paste code manually.

### Editing Files

```
> fix the bug on line 42 of server.js

> add input validation to the createUser function in src/services/user.ts

> refactor the switch statement in src/router.ts to use a lookup object

> add JSDoc comments to all exported functions in src/lib/math.ts
```

Claude will propose edits and, with your permission, apply them directly to the file. You will see a diff of the changes before they are applied.

### Creating Files

```
> create a new React component called UserProfile in src/components/

> generate a Dockerfile for this Node.js application

> create a GitHub Actions workflow for CI/CD

> scaffold a new Express route for /api/users
```

Claude will create the file with appropriate content based on your existing project patterns and conventions.

### Multi-File Operations

```
> refactor the auth module — move the token logic from src/auth.ts into a new
  src/services/token-service.ts file and update all imports

> rename the "User" interface to "AppUser" across the entire codebase

> convert all callback-based functions in src/legacy/ to use async/await

> add error handling to all API route handlers in src/routes/
```

Claude can read and modify multiple files in a single operation, maintaining consistency across your codebase.

### Searching the Codebase

```
> find where the database connection is configured

> where is the JWT_SECRET environment variable used?

> find all files that import from the deprecated utils/old-helpers module

> search for any hardcoded API keys or secrets in the codebase
```

Claude uses search tools (grep, glob, file reading) under the hood to find what you need.

### Exercise: File Operations

Try these commands in a real project:

1. `claude "read the main entry point of this project and explain the startup sequence"`
2. `claude "find all files larger than 200 lines and suggest which ones should be split up"`
3. `claude "create a .env.example file based on all environment variables used in this project"`

---

## 6. Working with Git

Claude Code has deep Git integration. It can stage, commit, branch, diff, and even create pull requests on your behalf.

### Common Git Operations

```
> commit these changes with a descriptive message

> create a PR for the current branch

> review the diff and suggest improvements

> create a new branch called feature/user-authentication

> what changed since the last release tag?

> show me all commits by author "alex" in the last week
```

### Git Workflow Automation

Claude Code excels at combining Git operations into natural workflows:

```
> look at my staged changes, write a conventional commit message,
  and commit them

> create a new branch from main, implement the login form component,
  write tests, commit everything, and push

> review the diff between my branch and main, then create a PR with
  a detailed description
```

### Commit Message Generation

One of the most popular uses of Claude Code with Git is generating high-quality commit messages:

```
> commit my changes

# Claude will:
# 1. Run git diff to see what changed
# 2. Analyze the changes
# 3. Generate a descriptive, conventional commit message
# 4. Ask for your approval before committing
```

### Pull Request Workflows

```
> create a pull request for this branch

# Claude will:
# 1. Check your branch status
# 2. Review all commits and changes
# 3. Generate a PR title and description
# 4. Use the `gh` CLI to create the PR
# 5. Return the PR URL to you
```

### Pre-Commit Review

```
> review my changes before I commit

# Claude will:
# 1. Look at the git diff (staged and unstaged)
# 2. Check for potential bugs, typos, or issues
# 3. Suggest improvements
# 4. Flag anything that looks unfinished (TODOs, debug code, etc.)
```

### Exercise: Git Workflow

Practice this sequence in a real project:

1. Make a small code change manually.
2. Ask Claude: `"review my uncommitted changes"`
3. Ask Claude: `"commit these changes with a good message"`
4. Ask Claude: `"what does the commit history for the last 5 commits look like?"`

---

## 7. Working with Tests

Claude Code can run your test suite, interpret results, write new tests, and even fix failing tests in a loop until they pass.

### Running and Fixing Tests

```
> run the test suite and fix any failures

# Claude will:
# 1. Detect your test framework (Jest, pytest, Go test, etc.)
# 2. Run the tests
# 3. Analyze failures
# 4. Fix the code or the tests as appropriate
# 5. Re-run to verify the fix
```

### Writing New Tests

```
> write tests for the UserService class

> add unit tests for the calculateDiscount function with edge cases

> create integration tests for the /api/orders endpoint

> increase code coverage for the auth module to at least 80%
```

### Test-Driven Development (TDD) with Claude Code

Claude Code is an excellent TDD partner. Here is a typical TDD workflow:

```
Step 1:
> write a failing test for a function called "parseEmail" that extracts
  the username and domain from an email address

Step 2:
> now implement the parseEmail function to make the test pass

Step 3:
> add edge case tests: invalid emails, emails with subdomains,
  emails with plus addressing

Step 4:
> update the implementation to handle all the new edge cases
```

### Interpreting Test Output

```
# Pipe test output directly to Claude
npm test 2>&1 | claude -p "explain these test results and suggest fixes"

# Or in interactive mode
> run the tests and give me a summary of what passed and what failed
```

### Exercise: Testing Workflow

1. Ask Claude to write tests for an untested function in your project.
2. Run the tests with Claude and verify they pass.
3. Intentionally break the function and ask Claude to `"run the tests and fix whatever is broken"`.
4. Observe how Claude diagnoses the failure and applies the fix.

---

## 8. Context Management

Understanding how Claude Code's context window works is essential for getting consistently good results, especially during long sessions.

### How the Context Window Works

Claude Code sends your conversation history (your prompts, Claude's responses, file contents, command outputs) as context with every message. The context window has a finite size. When the window is full, the oldest parts of the conversation are dropped, and Claude loses access to that information.

**Implications:**
- Short, focused conversations produce better results than marathon sessions.
- Large files and command outputs consume significant context.
- When Claude seems to "forget" something you discussed earlier, the context may have rolled off.

### When and How to Use `/compact`

The `/compact` command compresses your conversation into a summary, freeing up context space:

```
> /compact

# With guidance on what to preserve
> /compact keep the details about the database migration plan
```

**Use `/compact` when:**
- You have been working for a while and notice Claude forgetting earlier context.
- You are about to start a new subtask within the same project.
- Claude's responses seem less precise or relevant than earlier.
- You have viewed large files or long command outputs that are no longer needed.

**Do not use `/compact` when:**
- You need Claude to remember exact code snippets from earlier.
- You are in the middle of a multi-step operation where every detail matters.

### Strategic Use of `/clear`

```
> /clear
```

`/clear` removes all conversation history. Use it when:
- You are switching to a completely unrelated task.
- The conversation has gone off track and you want a fresh start.
- You want Claude to re-read project files with fresh eyes instead of relying on stale context.

### Using `--continue` to Maintain State

```bash
# Session 1: Start working on a feature
claude "implement the user authentication flow"

# ... you close your terminal or step away ...

# Session 2: Pick up where you left off
claude --continue "now add password reset functionality"
```

The `--continue` flag reloads the most recent conversation from disk, so Claude has full context of what you were working on.

### Tips for Keeping Context Focused

1. **Be specific in your prompts.** Instead of "fix the bug," say "fix the null pointer exception in `src/services/user.ts` on line 87."

2. **Work on one task at a time.** Finish a task, commit, then start the next one with a fresh or compacted context.

3. **Use CLAUDE.md for persistent context.** Put project conventions, architecture notes, and common commands in your `CLAUDE.md` file so Claude knows them without you having to re-explain each session.

4. **Reference files by path instead of pasting content.** Let Claude read the file itself rather than pasting 200 lines into your prompt.

5. **Compact before starting a new subtask.** If you just finished the login page and now want to work on the dashboard, run `/compact` first.

### Context Management Flowchart

```
Start session
    |
    v
Work on Task A
    |
    v
Task A complete? --Yes--> /compact --> Work on Task B
    |                                       |
    No                                      v
    |                               Task B complete? --Yes--> /compact --> ...
    v                                       |
Continue Task A                             No
    |                                       |
    v                                       v
Context feeling stale?              Continue Task B
    |
   Yes --> /compact with guidance
    |
    No --> Keep working
```

---

## 9. Daily Workflow Patterns

This section presents real-world workflow patterns that experienced Claude Code users follow throughout their workday.

### Morning: Catch Up

```
# What happened while I was away?
> summarize the git changes since yesterday

> are there any new issues or PRs that need my attention?

> read CHANGELOG.md and tell me what was released recently
```

### Development: Building Features

```
# Start a new feature
> create a new branch called feature/shopping-cart

> read the existing product page code and the cart requirements in
  docs/cart-spec.md, then implement the shopping cart component

# Iterate on the implementation
> add quantity adjustment buttons to the cart items

> the total price is not updating when I change quantities, debug and fix it

# Validate your work
> run the tests for the cart module
```

### Code Review: Before Committing

```
# Self-review
> review all my uncommitted changes for bugs, typos, or issues

> are there any console.log statements I forgot to remove?

> check if I introduced any TypeScript type errors

# Clean up
> remove all debugging code and unused imports from the files I changed
```

### Debugging: When Things Break

```
# Start with the symptom
> the app crashes when I click the submit button on the registration form,
  debug it

# Claude will typically:
# 1. Read the relevant component code
# 2. Look at the form submission handler
# 3. Check for common issues (missing null checks, async errors, etc.)
# 4. Propose and apply a fix
# 5. Suggest how to verify the fix

# For backend issues
> users are reporting 500 errors on the /api/checkout endpoint.
  Check the route handler and recent changes.

# For performance issues
> the dashboard page takes 8 seconds to load. Profile the data fetching
  and suggest optimizations.
```

### End of Day: Wrap Up

```
# Commit and push
> commit all my changes with descriptive messages and push to the remote

# Or if you prefer a single commit
> stage all changes and create one commit summarizing today's work

# Leave notes for tomorrow
> add a TODO comment in the shopping cart component about the edge case
  we discovered with coupon codes

# Update project documentation
> update CLAUDE.md with the new patterns we established today
```

### Workflow Pattern: The Complete Feature Cycle

Here is a complete feature development cycle using Claude Code:

```bash
# 1. Start fresh
claude

# 2. Create a branch
> create a branch called feature/user-notifications

# 3. Understand the codebase
> explain how the existing notification system works.
  Look at src/services/ and src/models/

# 4. Implement
> implement email notifications for new user signups.
  Follow the patterns in the existing notification service.

# 5. Test
> write unit tests for the new email notification logic
> run all the tests

# 6. Review
> review all my changes for this feature. Check for edge cases,
  error handling, and security issues.

# 7. Fix any issues
> fix the issues you found in the review

# 8. Commit and PR
> commit the changes and create a PR with a detailed description
```

---

## 10. Practical Exercises

### Exercise 1: Mode Mastery

Practice switching between interactive and non-interactive modes.

**Tasks:**
1. Start an interactive session and ask Claude to explain your project structure.
2. Exit the session.
3. Use non-interactive mode to get a list of all functions in a specific file.
4. Pipe the output of `git log --oneline -10` into Claude and ask for a summary.
5. Resume your earlier interactive conversation with `--continue`.

### Exercise 2: Slash Command Drill

Open an interactive session and practice every slash command.

**Tasks:**
1. Use `/init` to create a `CLAUDE.md` file (if one does not exist).
2. Use `/memory` to edit the file and add your project's build command.
3. Have a conversation with Claude about your code. Then use `/compact` and verify that Claude still remembers the key points.
4. Use `/cost` to check your token usage.
5. Use `/model` to switch models and compare response quality.
6. Use `/clear` and confirm that Claude no longer remembers the previous conversation.

### Exercise 3: File Operations Sprint

Perform a series of file operations without pasting any code.

**Tasks:**
1. Ask Claude to read and explain three different files in your project.
2. Ask Claude to create a new utility function file.
3. Ask Claude to find all files that import a specific module.
4. Ask Claude to refactor a function to improve readability.
5. Ask Claude to add error handling to an existing function.

### Exercise 4: Git Workflow Practice

Complete a full Git workflow using only natural language.

**Tasks:**
1. Ask Claude to create a new branch.
2. Ask Claude to make a small code improvement.
3. Ask Claude to review the changes.
4. Ask Claude to commit with a descriptive message.
5. Ask Claude to create a pull request (if you have a remote set up).

### Exercise 5: Build a Daily Routine

Design your personal Claude Code workflow for a typical development day.

**Tasks:**
1. Write down your daily routine steps (morning review, development, testing, etc.).
2. For each step, craft the specific Claude Code prompts you would use.
3. Identify which steps work best in interactive mode vs non-interactive mode.
4. Create a shell alias or script for your most common non-interactive commands.

**Example alias file (`~/.claude-aliases.sh`):**

```bash
# Add to your .bashrc or .zshrc: source ~/.claude-aliases.sh

alias morning="git log --since='yesterday' --oneline | claude -p 'summarize these changes'"
alias review="git diff | claude -p 'review this diff for issues'"
alias quickfix="claude -p 'find and fix any linting errors in staged files'"
alias changelog="git log --oneline -20 | claude -p 'generate a changelog from these commits'"
```

---

## 11. Key Takeaways

1. **Interactive mode** (`claude`) is your daily driver for conversational development work. Use `--continue` and `--resume` to maintain continuity across sessions.

2. **Non-interactive mode** (`claude -p`) is essential for scripting, automation, and CI/CD pipelines. Combine it with Unix pipes for powerful one-liners.

3. **Slash commands** give you control over your session. The most important ones to internalize are `/compact` (save context), `/clear` (fresh start), `/init` (project setup), and `/cost` (monitor usage).

4. **Context management is a skill.** Learn when to compact, when to clear, and how to keep your prompts focused. Good context management is the difference between mediocre and excellent results.

5. **Claude Code is a Git power user.** Let it handle commits, PRs, and code review. It writes better commit messages than most humans.

6. **Natural language is the interface.** You do not need to memorize special syntax for file operations, Git commands, or test execution. Just describe what you want in plain English.

7. **Build a personal workflow.** The most productive Claude Code users have a consistent daily routine with established prompts for common tasks.

8. **Use CLAUDE.md as persistent memory.** Anything you find yourself repeating to Claude belongs in your `CLAUDE.md` file.

---

## 12. Next Module

**[Module 4: Advanced Prompting Techniques](../module-04-advanced-prompting/README.md)**

In the next module, you will learn how to write prompts that get dramatically better results from Claude Code. Topics include prompt structure, providing constraints, few-shot examples, chain-of-thought reasoning, and advanced techniques for complex multi-step tasks.

---

> **Quick Reference Card**
>
> | Action | Command |
> |--------|---------|
> | Start session | `claude` |
> | One-shot prompt | `claude -p "..."` |
> | Continue session | `claude -c` |
> | Resume old session | `claude --resume` |
> | Compress context | `/compact` |
> | Clear context | `/clear` |
> | Check cost | `/cost` |
> | Switch model | `/model` |
> | Init project | `/init` |
> | Edit memory | `/memory` |
> | Exit | `/quit` or Ctrl+C |
