# Module 8: Hooks & Custom Workflows

> **Course:** Claude Code — From Beginner to Expert
> **Module:** 8 of 10
> **Estimated Time:** 90-120 minutes
> **Difficulty:** Advanced

---

## Learning Objectives

By the end of this module, you will be able to:

- **Understand** the Claude Code hooks system and how it extends tool execution
- **Create** pre and post-execution hooks to validate, transform, log, and block tool actions
- **Build** custom CI/CD workflows that integrate Claude Code into your development pipeline
- **Automate** quality gates and validation checks that run without manual intervention
- **Design** multi-step workflow scripts that combine Claude Code with shell tooling
- **Debug** hook configurations and troubleshoot common issues

---

## Table of Contents

1. [What Are Hooks?](#1-what-are-hooks)
2. [Hook Types](#2-hook-types)
3. [Configuring Hooks](#3-configuring-hooks)
4. [Practical Hook Examples](#4-practical-hook-examples)
5. [Building CI/CD Workflows with Claude Code](#5-building-cicd-workflows-with-claude-code)
6. [Custom Workflow Patterns](#6-custom-workflow-patterns)
7. [SessionStart Hooks](#7-sessionstart-hooks)
8. [Debugging Hooks](#8-debugging-hooks)
9. [Practical Exercises](#9-practical-exercises)
10. [Key Takeaways](#10-key-takeaways)
11. [Next Module](#11-next-module)

---

## 1. What Are Hooks?

Hooks are **shell commands that execute automatically in response to Claude Code events**. They let you inject custom behavior at specific points in the tool execution lifecycle — before a tool runs, after it completes, when a user submits a prompt, or when Claude Code sends a notification.

If you have worked with **git hooks** (pre-commit, post-commit, pre-push), the concept is identical. Git hooks intercept git operations and let you run validation or transformation logic. Claude Code hooks do the same thing, but for Claude Code's tool calls.

### Why Hooks Matter

Without hooks, Claude Code operates as a closed system. You give it a task, it reads files, writes code, runs commands, and reports back. Hooks **open up that system** and let you:

- **Validate** — Inspect what Claude is about to do and block it if it violates your rules
- **Transform** — Modify inputs or outputs (e.g., auto-format code after every write)
- **Log** — Create an audit trail of every action Claude takes
- **Notify** — Send alerts to Slack, email, or desktop notifications
- **Enforce** — Apply team-wide quality gates that cannot be bypassed

### The Hook Execution Model

```
User gives Claude a task
        │
        ▼
Claude decides to use a tool (e.g., Write a file)
        │
        ▼
┌─────────────────────────┐
│  PreToolExecution Hooks  │ ← Runs BEFORE the tool executes
│  - Can inspect the tool  │   - Exit code 0: proceed
│  - Can inspect inputs    │   - Exit code != 0: BLOCK the tool
└───────────┬─────────────┘
            │ (if all hooks pass)
            ▼
┌─────────────────────────┐
│  Tool Executes           │ ← The actual tool runs (Write, Bash, etc.)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  PostToolExecution Hooks │ ← Runs AFTER the tool completes
│  - Can inspect results   │   - Used for logging, cleanup, formatting
│  - Cannot block (already │
│    executed)              │
└─────────────────────────┘
```

### Where Hooks Are Configured

Hooks live in your settings files, following the same hierarchy as other Claude Code configuration:

| Location | Scope | Use Case |
|---|---|---|
| `.claude/settings.json` | Project-level | Team-shared hooks (commit to Git) |
| `.claude/settings.local.json` | Project-level, personal | Your personal hooks for this project |
| `~/.claude/settings.json` | User-level (all projects) | Hooks that apply everywhere you use Claude Code |

---

## 2. Hook Types

Claude Code supports four distinct hook types, each triggered at a different point in the interaction lifecycle.

### 2.1 PreToolExecution Hooks

**When they run:** Immediately BEFORE a tool is executed, after Claude has decided to use the tool but before the action takes effect.

**What they can do:**
- Inspect the tool name (e.g., `Bash`, `Write`, `Edit`, `Read`)
- Inspect the tool input parameters (e.g., the command to be run, the file path to be written)
- **Block execution** by returning a non-zero exit code
- Log intended actions before they happen

**Key behavior:** If a PreToolExecution hook exits with a non-zero code, the tool call is **blocked entirely**. Claude Code will see that the tool was blocked and may attempt an alternative approach or ask the user for guidance.

**Environment variables available:**
| Variable | Description |
|---|---|
| `$TOOL_NAME` | The name of the tool about to execute (e.g., "Bash", "Write") |
| `$TOOL_INPUT` | The input/parameters being passed to the tool |
| `$FILE_PATH` | The file path (for file-related tools like Write, Edit, Read) |

**Use cases:**
- Security gates: Block dangerous shell commands
- Validation: Ensure file writes go to allowed directories only
- Audit logging: Record every action before it happens
- Policy enforcement: Prevent modifications to protected files

### 2.2 PostToolExecution Hooks

**When they run:** Immediately AFTER a tool has finished executing, once the result is available.

**What they can do:**
- Inspect the tool result and output
- Perform follow-up actions (formatting, linting, notifications)
- Log completed actions with their results

**Key behavior:** PostToolExecution hooks **cannot block** the tool — it has already executed. They are purely for follow-up actions, logging, and transformations on the result.

**Environment variables available:**
| Variable | Description |
|---|---|
| `$TOOL_NAME` | The name of the tool that just executed |
| `$TOOL_INPUT` | The input that was passed to the tool |
| `$TOOL_OUTPUT` | The output/result of the tool execution |
| `$FILE_PATH` | The file path (for file-related tools) |

**Use cases:**
- Auto-formatting: Run Prettier or Black after every file write
- Auto-linting: Run ESLint after every edit
- Notifications: Alert the team when Claude modifies critical files
- Metrics: Track tool usage patterns and timing

### 2.3 UserPromptSubmit Hooks

**When they run:** When the user submits a prompt to Claude Code, before the prompt is processed.

**What they can do:**
- Inspect and validate user input
- Inject additional context into the prompt
- Block prompts that violate organizational policies
- Log all user interactions

**Key behavior:** These hooks run on the user's input, not on Claude's tool usage. They act as a preprocessing layer on the conversation itself.

**Use cases:**
- Input sanitization: Strip sensitive data from prompts before they are sent
- Context injection: Automatically append project state information
- Policy enforcement: Block prompts that ask for prohibited actions
- Usage logging: Track what developers are asking Claude to do

### 2.4 Notification Hooks

**When they run:** When Claude Code wants to notify the user of something — typically when a long-running task completes or when Claude needs attention.

**What they can do:**
- Route notifications to different channels (desktop, Slack, email)
- Filter or suppress certain notification types
- Enrich notifications with additional context

**Use cases:**
- Desktop notifications: Pop up a system notification when a task finishes
- Slack integration: Post to a team channel when Claude completes a review
- Sound alerts: Play a sound when Claude needs your input
- Mobile push: Forward notifications to your phone for remote monitoring

---

## 3. Configuring Hooks

Hooks are configured in your settings JSON files using a structured format.

### Basic Hook Structure

```json
{
  "hooks": {
    "<HookType>": [
      {
        "matcher": "<ToolNamePattern>",
        "hooks": [
          {
            "type": "command",
            "command": "<shell command to execute>"
          }
        ]
      }
    ]
  }
}
```

### Configuration Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `hooks` | Object | Yes | Top-level container for all hook definitions |
| `<HookType>` | Array | Yes | One of: `PreToolExecution`, `PostToolExecution`, `UserPromptSubmit`, `Notification` |
| `matcher` | String | No | Regex pattern to match tool names. Omit to match all tools. |
| `hooks` | Array | Yes | List of hook commands to run when the matcher matches |
| `type` | String | Yes | Currently only `"command"` is supported |
| `command` | String | Yes | The shell command to execute |

### The Matcher Pattern

The `matcher` field is a **regular expression** that is tested against the tool name. Only tool calls whose names match the pattern will trigger the hook.

```json
// Match only the Bash tool
"matcher": "Bash"

// Match only the Write tool
"matcher": "Write"

// Match Write OR Edit tools
"matcher": "Write|Edit"

// Match all tools (or simply omit the matcher)
"matcher": ".*"

// Match any tool that starts with "Read"
"matcher": "^Read"
```

If you omit the `matcher` field entirely, the hook runs for **every** tool call.

### Full Configuration Example

Here is a complete `.claude/settings.json` with hooks configured for multiple event types:

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "echo \"$(date '+%Y-%m-%d %H:%M:%S'): PRE Bash - $TOOL_INPUT\" >> /tmp/claude-audit.log"
          }
        ]
      },
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "if echo \"$FILE_PATH\" | grep -q 'node_modules'; then echo 'BLOCKED: Cannot modify node_modules' >&2; exit 1; fi"
          }
        ]
      }
    ],
    "PostToolExecution": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "if [[ \"$FILE_PATH\" == *.ts ]] || [[ \"$FILE_PATH\" == *.tsx ]]; then npx prettier --write \"$FILE_PATH\" 2>/dev/null; fi"
          }
        ]
      },
      {
        "matcher": ".*",
        "hooks": [
          {
            "type": "command",
            "command": "echo \"$(date '+%Y-%m-%d %H:%M:%S'): POST $TOOL_NAME completed\" >> /tmp/claude-audit.log"
          }
        ]
      }
    ],
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "echo '{\"decision\": \"approve\"}'"
          }
        ]
      }
    ],
    "Notification": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "notify-send 'Claude Code' \"$TOOL_INPUT\" 2>/dev/null || osascript -e 'display notification \"'\"$TOOL_INPUT\"'\" with title \"Claude Code\"' 2>/dev/null || true"
          }
        ]
      }
    ]
  }
}
```

### Multiple Hooks Per Event

You can attach **multiple hooks** to the same event type with different matchers. They execute in the order they are defined:

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Hook 1: Logging bash command' >> /tmp/hook.log"
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Hook 2: Validating bash command' >> /tmp/hook.log"
          }
        ]
      },
      {
        "matcher": "Write",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Hook 3: Validating file write' >> /tmp/hook.log"
          }
        ]
      }
    ]
  }
}
```

When Claude runs a Bash command, hooks 1 and 2 both fire (in order). When Claude writes a file, only hook 3 fires.

### Multiple Commands in a Single Hook

You can also define multiple commands within a single hook entry. All commands run sequentially:

```json
{
  "matcher": "Write",
  "hooks": [
    {
      "type": "command",
      "command": "echo 'First command: log the write'"
    },
    {
      "type": "command",
      "command": "echo 'Second command: validate the write'"
    }
  ]
}
```

---

## 4. Practical Hook Examples

This section provides battle-tested hook configurations for common real-world scenarios.

### 4.1 Auto-Format on File Write

Automatically run Prettier on every TypeScript or TSX file that Claude writes or edits:

```json
{
  "hooks": {
    "PostToolExecution": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "if [[ \"$FILE_PATH\" == *.ts ]] || [[ \"$FILE_PATH\" == *.tsx ]]; then npx prettier --write \"$FILE_PATH\"; fi"
          }
        ]
      }
    ]
  }
}
```

**How it works:**
1. Claude writes or edits a file
2. The PostToolExecution hook fires
3. The command checks if the file is `.ts` or `.tsx`
4. If yes, Prettier formats the file in place
5. Claude does not even know the formatting happened — it just sees the formatted result on subsequent reads

**Extending for multiple languages:**

```json
{
  "type": "command",
  "command": "case \"$FILE_PATH\" in *.ts|*.tsx|*.js|*.jsx|*.json|*.css|*.md) npx prettier --write \"$FILE_PATH\" 2>/dev/null || true;; *.py) black \"$FILE_PATH\" 2>/dev/null || true;; *.go) gofmt -w \"$FILE_PATH\" 2>/dev/null || true;; esac"
}
```

### 4.2 Security Gate — Block Dangerous Commands

Prevent Claude from executing destructive shell commands, no matter what:

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "if echo \"$TOOL_INPUT\" | grep -qE 'rm -rf|DROP TABLE|format|mkfs|dd if=|:(){ :|:& };:'; then echo 'BLOCKED: Dangerous command detected' >&2; exit 1; fi"
          }
        ]
      }
    ]
  }
}
```

**How it works:**
1. Claude decides to run a bash command
2. The PreToolExecution hook fires BEFORE the command runs
3. The command is checked against a regex pattern of known dangerous commands
4. If a match is found, the hook prints an error to stderr and exits with code 1
5. The non-zero exit code **blocks the tool** — the bash command never executes
6. Claude sees the block and will either try an alternative or inform the user

**A more comprehensive security gate:**

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "BLOCKED_PATTERNS='rm -rf /|rm -rf ~|DROP TABLE|DROP DATABASE|format c:|mkfs\\.|dd if=|chmod -R 777|curl.*\\| ?bash|wget.*\\| ?bash|>\\s*/dev/sd|shutdown|reboot|init 0|kill -9 1'; if echo \"$TOOL_INPUT\" | grep -qE \"$BLOCKED_PATTERNS\"; then echo \"SECURITY BLOCK: Command matches a dangerous pattern. Review and run manually if intended.\" >&2; exit 1; fi"
          }
        ]
      }
    ]
  }
}
```

This extended version blocks:
- Recursive deletion of root or home directories
- SQL DROP commands
- Disk formatting commands
- Piping remote scripts directly to bash
- Overwriting block devices
- System shutdown/reboot commands
- Killing PID 1

### 4.3 Audit Logging

Create a complete audit trail of every tool action Claude takes:

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": ".*",
        "hooks": [
          {
            "type": "command",
            "command": "echo \"$(date '+%Y-%m-%d %H:%M:%S') | PRE  | Tool=$TOOL_NAME | Input=$(echo $TOOL_INPUT | head -c 200)\" >> ~/.claude/audit.log"
          }
        ]
      }
    ],
    "PostToolExecution": [
      {
        "matcher": ".*",
        "hooks": [
          {
            "type": "command",
            "command": "echo \"$(date '+%Y-%m-%d %H:%M:%S') | POST | Tool=$TOOL_NAME | Output=$(echo $TOOL_OUTPUT | head -c 200)\" >> ~/.claude/audit.log"
          }
        ]
      }
    ]
  }
}
```

**Sample audit log output:**

```
2025-05-15 14:23:01 | PRE  | Tool=Read | Input=/home/user/project/src/app.ts
2025-05-15 14:23:01 | POST | Tool=Read | Output=import express from 'express'; const app = express()...
2025-05-15 14:23:05 | PRE  | Tool=Write | Input=/home/user/project/src/middleware/auth.ts
2025-05-15 14:23:05 | POST | Tool=Write | Output=File written successfully
2025-05-15 14:23:08 | PRE  | Tool=Bash | Input=npm test
2025-05-15 14:23:12 | POST | Tool=Bash | Output=Tests: 42 passed, 0 failed
```

**Why audit logging matters:**
- Track what Claude did in a session after the fact
- Compliance and security auditing for enterprise environments
- Debugging when Claude's changes cause unexpected behavior
- Team visibility into AI-assisted changes

### 4.4 Auto-Lint After Edits

Automatically run ESLint with auto-fix after every file change:

```json
{
  "hooks": {
    "PostToolExecution": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "if [[ \"$FILE_PATH\" == *.ts ]] || [[ \"$FILE_PATH\" == *.tsx ]] || [[ \"$FILE_PATH\" == *.js ]] || [[ \"$FILE_PATH\" == *.jsx ]]; then npx eslint --fix \"$FILE_PATH\" 2>/dev/null || true; fi"
          }
        ]
      }
    ]
  }
}
```

### 4.5 Protected File Guard

Prevent Claude from modifying certain critical files:

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "PROTECTED='.env .env.local .env.production package-lock.json yarn.lock pnpm-lock.yaml'; for f in $PROTECTED; do if echo \"$FILE_PATH\" | grep -q \"$f\"; then echo \"BLOCKED: $f is a protected file and cannot be modified by Claude Code.\" >&2; exit 1; fi; done"
          }
        ]
      }
    ]
  }
}
```

This prevents Claude from modifying:
- Environment files (`.env`, `.env.local`, `.env.production`)
- Lock files (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`)

### 4.6 Notification on File Changes

Send a desktop notification whenever Claude modifies a file:

```json
{
  "hooks": {
    "PostToolExecution": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "BASENAME=$(basename \"$FILE_PATH\" 2>/dev/null); notify-send 'Claude Code' \"Modified: $BASENAME\" 2>/dev/null || osascript -e \"display notification \\\"Modified: $BASENAME\\\" with title \\\"Claude Code\\\"\" 2>/dev/null || true"
          }
        ]
      }
    ]
  }
}
```

This uses `notify-send` on Linux and `osascript` on macOS for native desktop notifications.

### 4.7 Automatic Test Runner

Run related tests whenever Claude modifies a source file:

```json
{
  "hooks": {
    "PostToolExecution": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "if [[ \"$FILE_PATH\" == *.ts ]] && [[ \"$FILE_PATH\" != *.test.ts ]] && [[ \"$FILE_PATH\" != *.spec.ts ]]; then TEST_FILE=$(echo \"$FILE_PATH\" | sed 's/\\.ts$/.test.ts/'); if [ -f \"$TEST_FILE\" ]; then npx jest \"$TEST_FILE\" --passWithNoTests 2>/dev/null || true; fi; fi"
          }
        ]
      }
    ]
  }
}
```

When Claude edits `src/utils/parser.ts`, this hook automatically looks for and runs `src/utils/parser.test.ts`.

---

## 5. Building CI/CD Workflows with Claude Code

Claude Code's headless mode (`-p` flag) and JSON output format make it a powerful component in CI/CD pipelines. This section covers practical integration patterns.

### 5.1 GitHub Actions — PR Review Bot

Automatically review every pull request with Claude Code:

```yaml
name: Claude Code PR Review
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  claude-review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install Claude Code
        run: npm install -g @anthropic-ai/claude-code

      - name: Get PR diff
        run: git diff origin/${{ github.base_ref }}...HEAD > pr-diff.txt

      - name: Review PR with Claude
        run: |
          claude -p "You are a code reviewer. Review the following PR diff for:
          1. Bugs and logic errors
          2. Security vulnerabilities
          3. Performance issues
          4. Code style and readability
          5. Missing error handling
          6. Missing tests

          Be specific. Reference file names and line numbers.
          Format your review as markdown with sections for each category.
          If everything looks good in a category, say so.

          Here is the diff:
          $(cat pr-diff.txt)" \
            --output-format text \
            --dangerously-skip-permissions \
            > review-output.md
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}

      - name: Post Review Comment
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const review = fs.readFileSync('review-output.md', 'utf8');
            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              body: `## Claude Code Review\n\n${review}\n\n---\n*Automated review by Claude Code*`
            });
```

**What this workflow does:**
1. Triggers on every PR open or update
2. Checks out the code with full git history
3. Generates the PR diff
4. Sends the diff to Claude Code for review
5. Posts the review as a PR comment

### 5.2 GitHub Actions — Automated Bug Fix

Automatically attempt to fix failing tests:

```yaml
name: Claude Auto-Fix
on:
  workflow_dispatch:
    inputs:
      issue_description:
        description: 'Description of the bug to fix'
        required: true

jobs:
  auto-fix:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Install Claude Code
        run: npm install -g @anthropic-ai/claude-code

      - name: Run tests and capture failures
        id: test
        continue-on-error: true
        run: npm test 2>&1 | tee test-output.log

      - name: Fix failing tests with Claude
        if: steps.test.outcome == 'failure'
        run: |
          claude -p "The following tests are failing. Analyze the test output and fix the SOURCE CODE (not the tests) to make them pass.

          Bug description: ${{ github.event.inputs.issue_description }}

          Test output:
          $(cat test-output.log)

          Fix the code and explain what you changed." \
            --dangerously-skip-permissions
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}

      - name: Verify fix
        run: npm test

      - name: Create PR with fix
        if: success()
        run: |
          git config user.name "Claude Code Bot"
          git config user.email "claude-bot@example.com"
          git checkout -b fix/claude-auto-fix-${{ github.run_number }}
          git add -A
          git commit -m "fix: auto-fix failing tests

          Fixed by Claude Code based on test output analysis.
          Bug description: ${{ github.event.inputs.issue_description }}"
          git push origin fix/claude-auto-fix-${{ github.run_number }}
          gh pr create \
            --title "fix: Auto-fix for failing tests" \
            --body "This PR was automatically generated by Claude Code to fix failing tests." \
            --base main
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 5.3 Local Automated Bug Fix Script

A simpler version you can run locally:

```bash
#!/bin/bash
# auto-fix.sh — Automatically fix failing tests using Claude Code
set -euo pipefail

echo "=== Running tests ==="
if npm test 2>&1 | tee test-output.log; then
  echo "All tests pass. Nothing to fix."
  exit 0
fi

echo ""
echo "=== Tests failed. Asking Claude Code to fix... ==="
echo ""

cat test-output.log | claude -p \
  "These tests are failing. Analyze the failures carefully.
   Fix the source code (NOT the tests) to make them pass.
   Explain each change you make." \
  --dangerously-skip-permissions

echo ""
echo "=== Re-running tests to verify fix ==="
echo ""

if npm test; then
  echo "All tests pass after fix!"
else
  echo "Tests still failing. Manual intervention required."
  exit 1
fi
```

**Usage:**

```bash
chmod +x auto-fix.sh
./auto-fix.sh
```

### 5.4 GitLab CI Integration

```yaml
# .gitlab-ci.yml
stages:
  - review
  - fix

claude-review:
  stage: review
  image: node:20
  only:
    - merge_requests
  script:
    - npm install -g @anthropic-ai/claude-code
    - git diff origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD > diff.txt
    - |
      claude -p "Review this merge request diff for bugs, security issues, and code quality:
      $(cat diff.txt)" \
        --output-format text \
        --dangerously-skip-permissions \
        > review.md
    - cat review.md
  artifacts:
    paths:
      - review.md
  variables:
    ANTHROPIC_API_KEY: $ANTHROPIC_API_KEY

claude-auto-fix:
  stage: fix
  image: node:20
  when: manual
  script:
    - npm install -g @anthropic-ai/claude-code
    - npm ci
    - npm test 2>&1 | tee test-output.log || true
    - |
      claude -p "Fix the failing tests shown in this output:
      $(cat test-output.log)" \
        --dangerously-skip-permissions
    - npm test
  variables:
    ANTHROPIC_API_KEY: $ANTHROPIC_API_KEY
```

### 5.5 Pre-Commit Hook Integration

Integrate Claude Code into your git pre-commit workflow:

```bash
#!/bin/bash
# .git/hooks/pre-commit (or use with husky/lint-staged)
# Runs Claude Code to review staged changes before committing

STAGED_DIFF=$(git diff --cached)

if [ -z "$STAGED_DIFF" ]; then
  exit 0
fi

echo "Running Claude Code pre-commit review..."

REVIEW=$(echo "$STAGED_DIFF" | claude -p \
  "Review this git diff for obvious bugs, security issues, or accidentally committed secrets (API keys, passwords, tokens).

   If you find critical issues, start your response with 'CRITICAL:'.
   If everything looks acceptable, start with 'OK:'." \
  --output-format text \
  --dangerously-skip-permissions 2>/dev/null)

if echo "$REVIEW" | grep -q "^CRITICAL:"; then
  echo ""
  echo "=== Claude Code found critical issues ==="
  echo "$REVIEW"
  echo ""
  echo "Commit blocked. Fix the issues above or use --no-verify to bypass."
  exit 1
fi

echo "Claude Code review: OK"
exit 0
```

---

## 6. Custom Workflow Patterns

Beyond CI/CD, you can build powerful local workflows that combine Claude Code with shell scripting for everyday development tasks.

### 6.1 The Review-Fix-Commit Loop

A workflow that reviews your changes, optionally fixes issues, and commits with an AI-generated message:

```bash
#!/bin/bash
# smart-commit.sh — AI-assisted commit workflow
set -euo pipefail

# Step 1: Check for staged changes
if [ -z "$(git diff --cached --name-only)" ]; then
  echo "No staged changes. Stage files first with 'git add'."
  exit 1
fi

# Step 2: Review staged changes
echo "=== Reviewing staged changes ==="
REVIEW=$(git diff --cached | claude -p \
  "Review these staged changes. List any issues found:
   - Bugs or logic errors
   - Missing error handling
   - Code style issues
   - Security concerns

   If no issues found, say 'No issues found.'
   Be concise — bullet points only." \
  --output-format text \
  --dangerously-skip-permissions)

echo "$REVIEW"
echo ""

# Step 3: Optionally fix issues
if ! echo "$REVIEW" | grep -qi "no issues found"; then
  read -p "Issues found. Attempt auto-fix? (y/n) " -n 1 -r
  echo ""
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "=== Fixing issues ==="
    claude -p "Fix the issues identified in this review: $REVIEW" \
      --dangerously-skip-permissions

    echo ""
    echo "=== Re-stage fixed files ==="
    git add -u
  fi
fi

# Step 4: Generate commit message and commit
echo "=== Generating commit message ==="
COMMIT_MSG=$(git diff --cached | claude -p \
  "Generate a concise git commit message for these changes.
   Follow the Conventional Commits format (feat:, fix:, refactor:, docs:, test:, chore:).
   First line: max 72 characters.
   Optional body: explain WHY, not WHAT.
   Output ONLY the commit message, nothing else." \
  --output-format text \
  --dangerously-skip-permissions)

echo "Proposed commit message:"
echo "---"
echo "$COMMIT_MSG"
echo "---"
echo ""

read -p "Use this message? (y/n/e for edit) " -n 1 -r
echo ""

case $REPLY in
  [Yy])
    git commit -m "$COMMIT_MSG"
    echo "Committed successfully."
    ;;
  [Ee])
    git commit -e -m "$COMMIT_MSG"
    ;;
  *)
    echo "Commit aborted."
    exit 1
    ;;
esac
```

### 6.2 The Test-Driven Development Loop

Use Claude Code to drive a TDD workflow:

```bash
#!/bin/bash
# tdd.sh — TDD workflow powered by Claude Code
# Usage: ./tdd.sh "user authentication with JWT tokens"
set -euo pipefail

FEATURE_DESC="$1"

if [ -z "$FEATURE_DESC" ]; then
  echo "Usage: ./tdd.sh '<feature description>'"
  exit 1
fi

echo "=== TDD Workflow for: $FEATURE_DESC ==="
echo ""

# Step 1: Write a failing test
echo "--- Step 1: Writing failing test ---"
claude -p "Write a comprehensive test for this feature: $FEATURE_DESC

Use the project's existing test framework and patterns.
The test should cover:
- Happy path
- Edge cases
- Error cases

Do NOT implement the feature yet — only write the test.
The test SHOULD fail when run." \
  --dangerously-skip-permissions

echo ""

# Step 2: Run the test (should fail)
echo "--- Step 2: Running test (expecting failure) ---"
if npm test 2>&1 | tail -20; then
  echo ""
  echo "WARNING: Tests passed! The test may not be testing new behavior."
  read -p "Continue anyway? (y/n) " -n 1 -r
  echo ""
  [[ ! $REPLY =~ ^[Yy]$ ]] && exit 1
else
  echo ""
  echo "Tests failed as expected (RED phase)."
fi

echo ""

# Step 3: Implement the feature (minimal)
echo "--- Step 3: Implementing feature (GREEN phase) ---"
claude -p "The tests for '$FEATURE_DESC' are now written but failing.
Implement the MINIMUM code necessary to make all tests pass.
Do not over-engineer. Do not add features not covered by tests.
Focus on making the tests green." \
  --dangerously-skip-permissions

echo ""

# Step 4: Verify tests pass
echo "--- Step 4: Verifying tests pass ---"
if npm test; then
  echo ""
  echo "All tests pass (GREEN phase complete)."
else
  echo ""
  echo "Tests still failing. Running another fix attempt..."
  claude -p "The tests are still failing after implementation. Analyze the test output and fix the implementation." \
    --dangerously-skip-permissions
  npm test
fi

echo ""

# Step 5: Refactor
echo "--- Step 5: Refactoring (REFACTOR phase) ---"
read -p "Refactor the implementation? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
  claude -p "Refactor the implementation of '$FEATURE_DESC' for:
  - Clean code and readability
  - Performance
  - Following project conventions

  IMPORTANT: All existing tests must continue to pass after refactoring." \
    --dangerously-skip-permissions

  echo ""
  echo "--- Verifying tests still pass after refactor ---"
  npm test
fi

echo ""
echo "=== TDD Workflow Complete ==="
```

**Usage:**

```bash
chmod +x tdd.sh
./tdd.sh "user registration with email validation"
```

### 6.3 Migration Assistant

Automate library or framework migrations:

```bash
#!/bin/bash
# migrate.sh — Assisted migration workflow
# Usage: ./migrate.sh "Migrate from Express to Fastify"
set -euo pipefail

MIGRATION_DESC="$1"

echo "=== Migration: $MIGRATION_DESC ==="
echo ""

# Step 1: Analysis
echo "--- Step 1: Analyzing migration scope ---"
claude -p "Analyze the codebase for this migration: $MIGRATION_DESC

List all files that need to change, grouped by:
1. Critical path (must change for basic functionality)
2. Secondary (should change for full feature parity)
3. Optional (nice to have, can be done later)

For each file, briefly describe what needs to change." \
  --output-format text \
  --dangerously-skip-permissions | tee migration-plan.txt

echo ""
read -p "Proceed with migration? (y/n) " -n 1 -r
echo ""
[[ ! $REPLY =~ ^[Yy]$ ]] && exit 1

# Step 2: Create a migration branch
BRANCH_NAME="migrate/$(echo "$MIGRATION_DESC" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | head -c 50)"
git checkout -b "$BRANCH_NAME"

# Step 3: Execute migration
echo "--- Step 2: Executing migration ---"
claude -p "Execute the migration described in this plan:
$(cat migration-plan.txt)

Start with the critical path files. After each group of changes, make sure the project still builds.
Run tests after each significant change." \
  --dangerously-skip-permissions

# Step 4: Final verification
echo "--- Step 3: Final verification ---"
echo "Running full test suite..."
npm test

echo "Running build..."
npm run build

echo ""
echo "=== Migration complete on branch: $BRANCH_NAME ==="
echo "Review the changes, then create a PR when ready."
```

### 6.4 Documentation Generator

Generate or update documentation from code:

```bash
#!/bin/bash
# generate-docs.sh — Generate documentation from source code
set -euo pipefail

TARGET_DIR="${1:-.}"

echo "=== Generating documentation for: $TARGET_DIR ==="

claude -p "Analyze the source code in $TARGET_DIR and generate comprehensive documentation:

1. For each public module/class/function:
   - Description of what it does
   - Parameters and return types
   - Usage examples
   - Edge cases and gotchas

2. Architecture overview:
   - How modules connect
   - Data flow
   - Key design decisions

Write the documentation as JSDoc/TSDoc comments directly in the source files.
Do NOT create separate documentation files.
Only add or update doc comments — do not change any functional code." \
  --dangerously-skip-permissions

echo ""
echo "Documentation comments added. Review with: git diff"
```

### 6.5 Codebase Health Check

Run a comprehensive code quality analysis:

```bash
#!/bin/bash
# health-check.sh — AI-powered codebase health check
set -euo pipefail

echo "=== Codebase Health Check ==="
echo ""

REPORT=$(claude -p "Perform a comprehensive health check of this codebase. Analyze:

1. **Code Quality**: Dead code, code duplication, overly complex functions
2. **Security**: Hardcoded secrets, SQL injection risks, XSS vulnerabilities
3. **Dependencies**: Outdated packages, known vulnerabilities, unused deps
4. **Architecture**: Circular dependencies, god classes, tight coupling
5. **Testing**: Test coverage gaps, flaky test patterns, missing edge cases
6. **Performance**: N+1 queries, memory leaks, blocking operations

For each category, rate it GREEN (good), YELLOW (needs attention), or RED (critical).
Provide specific file names and line numbers for each finding.
Prioritize findings by severity." \
  --output-format text \
  --dangerously-skip-permissions)

echo "$REPORT" | tee health-report.md

echo ""
echo "Report saved to health-report.md"
```

---

## 7. SessionStart Hooks

SessionStart hooks are a special category designed to run **when a Claude Code session begins**, before any user interaction. They are ideal for environment setup, validation, and context preparation.

### Purpose

When you start a Claude Code session, you often need certain prerequisites in place:
- Is Docker running?
- Are environment variables set?
- Is the database accessible?
- Are dependencies installed?
- Is the correct Node.js version active?

SessionStart hooks automate these checks so you do not get halfway through a task before discovering your environment is broken.

### Configuration

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "if ! command -v docker &>/dev/null; then echo 'WARNING: Docker is not installed or not in PATH' >&2; fi"
          }
        ]
      }
    ]
  }
}
```

### Practical SessionStart Patterns

**Dependency Check:**

You can create a wrapper script that runs environment checks before launching Claude:

```bash
#!/bin/bash
# claude-start.sh — Launch Claude Code with environment validation
set -euo pipefail

echo "=== Pre-flight checks ==="

# Check Node.js version
NODE_VERSION=$(node --version 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 18 ]; then
  echo "ERROR: Node.js 18+ is required. Current: $(node --version 2>/dev/null || echo 'not installed')"
  exit 1
fi
echo "  Node.js: OK ($(node --version))"

# Check for required environment variables
if [ -z "${ANTHROPIC_API_KEY:-}" ]; then
  echo "ERROR: ANTHROPIC_API_KEY is not set"
  exit 1
fi
echo "  API Key: OK (set)"

# Check Docker (if needed)
if [ -f "docker-compose.yml" ] || [ -f "compose.yml" ]; then
  if ! docker info &>/dev/null; then
    echo "WARNING: Docker is not running. Some tasks may fail."
  else
    echo "  Docker: OK (running)"
  fi
fi

# Check dependencies are installed
if [ -f "package.json" ] && [ ! -d "node_modules" ]; then
  echo "  Dependencies: Installing..."
  npm install
else
  echo "  Dependencies: OK"
fi

echo ""
echo "=== All checks passed. Starting Claude Code ==="
echo ""

claude "$@"
```

**Usage:**

```bash
chmod +x claude-start.sh
./claude-start.sh
# Or with arguments:
./claude-start.sh -p "Fix the login bug"
```

**Database Readiness Check:**

```bash
#!/bin/bash
# Ensure the development database is running before Claude starts
if ! pg_isready -h localhost -p 5432 &>/dev/null; then
  echo "Starting development database..."
  docker compose up -d db

  # Wait for it to be ready
  for i in {1..30}; do
    if pg_isready -h localhost -p 5432 &>/dev/null; then
      echo "Database is ready."
      break
    fi
    sleep 1
  done
fi

claude "$@"
```

**Git State Validation:**

```bash
#!/bin/bash
# Warn if working directory is dirty
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  echo "WARNING: You have uncommitted changes."
  echo "Consider committing or stashing before starting a Claude Code session."
  echo ""
  git status --short
  echo ""
  read -p "Continue anyway? (y/n) " -n 1 -r
  echo ""
  [[ ! $REPLY =~ ^[Yy]$ ]] && exit 1
fi

claude "$@"
```

---

## 8. Debugging Hooks

Hooks run as shell commands in a subprocess, which means debugging them follows the same principles as debugging any shell script — but with some unique considerations.

### 8.1 Common Hook Errors

| Problem | Symptom | Solution |
|---|---|---|
| Hook command not found | `command not found` in logs | Use full paths (e.g., `/usr/local/bin/npx` instead of `npx`) |
| Permission denied | `Permission denied` error | Ensure the hook command is executable (`chmod +x`) |
| Environment variables empty | Hook runs but does nothing | Check variable names — they are case-sensitive (`$TOOL_NAME`, not `$tool_name`) |
| Hook blocks everything | All tool calls fail | Check your matcher regex — `".*"` matches everything |
| JSON syntax error | Hooks do not load at all | Validate your settings.json with a JSON linter |
| Hook runs but has no effect | No visible output or action | Redirect output to a log file to see what is happening |
| Special characters in input | Command fails with parse errors | Properly quote variables: `"$TOOL_INPUT"` not `$TOOL_INPUT` |

### 8.2 Logging for Debugging

The most reliable debugging technique is to add logging to your hooks:

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": ".*",
        "hooks": [
          {
            "type": "command",
            "command": "echo \"DEBUG HOOK: Tool=$TOOL_NAME Input='$TOOL_INPUT' FilePath='$FILE_PATH'\" >> /tmp/claude-hook-debug.log"
          }
        ]
      }
    ]
  }
}
```

Then monitor the log in a separate terminal:

```bash
tail -f /tmp/claude-hook-debug.log
```

### 8.3 Testing Hooks in Isolation

Before adding a hook to your configuration, test the command in isolation:

```bash
# Simulate the environment variables that Claude Code sets
export TOOL_NAME="Bash"
export TOOL_INPUT="npm test"
export FILE_PATH=""

# Run your hook command directly
if echo "$TOOL_INPUT" | grep -qE 'rm -rf|DROP TABLE'; then
  echo 'BLOCKED: Dangerous command detected' >&2
  exit 1
fi

echo "Hook passed (exit code: $?)"
```

**Testing a file-matching hook:**

```bash
export TOOL_NAME="Write"
export FILE_PATH="/home/user/project/src/app.ts"

# Test the formatting hook
if [[ "$FILE_PATH" == *.ts ]] || [[ "$FILE_PATH" == *.tsx ]]; then
  echo "Would run: npx prettier --write $FILE_PATH"
fi
```

### 8.4 Hook Execution Order

When multiple hooks match the same event, they execute in **definition order** (top to bottom in the JSON array):

```json
{
  "hooks": {
    "PreToolExecution": [
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "echo 'Hook A runs first'" }]
      },
      {
        "matcher": ".*",
        "hooks": [{ "type": "command", "command": "echo 'Hook B runs second'" }]
      },
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "echo 'Hook C runs third'" }]
      }
    ]
  }
}
```

For a Bash tool call, execution order is: Hook A, Hook B, Hook C.

**Important:** If Hook A exits with a non-zero code (for PreToolExecution), the tool is blocked immediately. Hooks B and C may or may not run depending on the implementation — do not rely on subsequent hooks executing after a block.

### 8.5 Settings Merge Behavior

Remember that hooks from different settings levels merge together:

```
User-level hooks (~/.claude/settings.json)
  + Project-level hooks (.claude/settings.json)
  + Local-level hooks (.claude/settings.local.json)
  = Combined hooks that all execute
```

If a hook seems to be firing unexpectedly, check all three levels. A hook defined in your user-level settings will fire in every project.

### 8.6 Performance Considerations

Hooks add latency to every tool call. Keep them fast:

- **Avoid network calls** in PreToolExecution hooks (they block the tool)
- **Use simple shell builtins** (`echo`, `grep`, `test`) instead of heavy programs
- **Avoid `npm` / `npx`** in pre-hooks (they have significant startup time). Use them in post-hooks where latency is less critical.
- **Use `|| true`** at the end of non-critical hooks to prevent failures from blocking Claude
- **Keep audit logs local** — do not send logs to remote services synchronously

**Example: Fast vs Slow Hooks**

```json
// FAST: Simple grep check (milliseconds)
{
  "type": "command",
  "command": "echo \"$TOOL_INPUT\" | grep -q 'rm -rf' && exit 1 || exit 0"
}

// SLOW: Running npx in a pre-hook (seconds)
{
  "type": "command",
  "command": "npx some-validator --check \"$TOOL_INPUT\""
}
```

Move slow operations to PostToolExecution hooks whenever possible, since they do not block the tool.

---

## 9. Practical Exercises

### Exercise 1: Build an Audit Logging System

**Objective:** Create a hook configuration that logs every tool action Claude takes, then analyze the log to understand Claude's behavior.

**Steps:**

1. Create a `.claude/settings.local.json` file with PreToolExecution and PostToolExecution hooks that log to `~/.claude/audit.log`:

   ```json
   {
     "hooks": {
       "PreToolExecution": [
         {
           "matcher": ".*",
           "hooks": [
             {
               "type": "command",
               "command": "echo \"$(date '+%H:%M:%S') | PRE  | $TOOL_NAME | $(echo $TOOL_INPUT | head -c 100)\" >> ~/.claude/audit.log"
             }
           ]
         }
       ],
       "PostToolExecution": [
         {
           "matcher": ".*",
           "hooks": [
             {
               "type": "command",
               "command": "echo \"$(date '+%H:%M:%S') | POST | $TOOL_NAME | done\" >> ~/.claude/audit.log"
             }
           ]
         }
       ]
     }
   }
   ```

2. Clear any existing log:
   ```bash
   > ~/.claude/audit.log
   ```

3. Start a Claude Code session and ask it to perform a multi-step task:
   ```
   > Add a new utility function called "slugify" that converts strings to URL-friendly slugs.
     Include tests.
   ```

4. After Claude finishes, review the audit log:
   ```bash
   cat ~/.claude/audit.log
   ```

5. Answer these questions:
   - How many tool calls did Claude make?
   - What was the sequence of tools used?
   - Did Claude read files before writing them?
   - Did Claude run tests after writing code?

**Success Criteria:** Your audit log captures a complete trace of Claude's actions with timestamps.

---

### Exercise 2: Create a Security Gate

**Objective:** Build a PreToolExecution hook that prevents Claude from running dangerous commands or modifying protected files.

**Steps:**

1. Define your security rules:
   - Block any bash command containing `rm -rf`, `DROP TABLE`, or `> /dev/`
   - Block writes to any file in a `config/secrets/` directory
   - Block writes to `.env` files
   - Allow everything else

2. Implement the hooks in `.claude/settings.local.json`:

   ```json
   {
     "hooks": {
       "PreToolExecution": [
         {
           "matcher": "Bash",
           "hooks": [
             {
               "type": "command",
               "command": "if echo \"$TOOL_INPUT\" | grep -qE 'rm -rf|DROP TABLE|> */dev/'; then echo 'SECURITY: Blocked dangerous command' >&2; exit 1; fi"
             }
           ]
         },
         {
           "matcher": "Write|Edit",
           "hooks": [
             {
               "type": "command",
               "command": "if echo \"$FILE_PATH\" | grep -qE 'config/secrets/|\\.env'; then echo 'SECURITY: Cannot modify protected file' >&2; exit 1; fi"
             }
           ]
         }
       ]
     }
   }
   ```

3. Test the security gate:
   - Ask Claude to run `rm -rf /tmp/test` — it should be blocked
   - Ask Claude to edit a regular source file — it should succeed
   - Ask Claude to create a `.env` file — it should be blocked

4. Refine your rules based on what you find. Are there false positives? Are there dangerous patterns you missed?

**Success Criteria:** Dangerous operations are blocked while normal development tasks proceed unimpeded.

---

### Exercise 3: Build an Auto-Format Pipeline

**Objective:** Create a PostToolExecution hook pipeline that automatically formats and lints every file Claude writes.

**Steps:**

1. Set up the required tools in your project:
   ```bash
   npm install --save-dev prettier eslint
   ```

2. Configure the auto-format hook:

   ```json
   {
     "hooks": {
       "PostToolExecution": [
         {
           "matcher": "Write|Edit",
           "hooks": [
             {
               "type": "command",
               "command": "case \"$FILE_PATH\" in *.ts|*.tsx|*.js|*.jsx|*.json|*.css) npx prettier --write \"$FILE_PATH\" 2>/dev/null || true;; esac"
             },
             {
               "type": "command",
               "command": "case \"$FILE_PATH\" in *.ts|*.tsx|*.js|*.jsx) npx eslint --fix \"$FILE_PATH\" 2>/dev/null || true;; esac"
             }
           ]
         }
       ]
     }
   }
   ```

3. Start a Claude Code session and ask it to create a new TypeScript file:
   ```
   > Create a utility module at src/utils/string-helpers.ts with functions
     for capitalizing, truncating, and slugifying strings.
   ```

4. After Claude writes the file, check if it was auto-formatted:
   ```bash
   # Run prettier check (should report no changes needed since hook already formatted)
   npx prettier --check src/utils/string-helpers.ts
   ```

5. Verify that the hook runs consistently by asking Claude to edit the file:
   ```
   > Add a "camelToKebab" function to the string-helpers module.
   ```

**Success Criteria:** Every file Claude writes or edits is automatically formatted and linted without you having to ask.

---

### Exercise 4: Create a CI/CD Review Workflow

**Objective:** Build a GitHub Actions workflow (or a local script simulating one) that uses Claude Code to review code changes.

**Steps:**

1. Create a review script that simulates a CI review:

   ```bash
   #!/bin/bash
   # review-changes.sh — Review uncommitted changes with Claude Code
   set -euo pipefail

   DIFF=$(git diff)

   if [ -z "$DIFF" ]; then
     DIFF=$(git diff --cached)
   fi

   if [ -z "$DIFF" ]; then
     echo "No changes to review."
     exit 0
   fi

   echo "=== Claude Code Review ==="
   echo ""

   echo "$DIFF" | claude -p \
     "You are a senior code reviewer. Review this diff and provide feedback:

     ## Review Checklist
     1. **Bugs**: Any logic errors or potential runtime failures?
     2. **Security**: Any vulnerabilities or unsafe patterns?
     3. **Performance**: Any obvious performance issues?
     4. **Style**: Does the code follow clean code principles?
     5. **Tests**: Are there any changes that should have corresponding tests?

     Format your response as a structured review with clear sections.
     Use severity labels: [CRITICAL], [WARNING], [SUGGESTION], [PRAISE].
     Be specific — reference exact code snippets." \
     --output-format text \
     --dangerously-skip-permissions
   ```

2. Make some changes to files in your project (intentionally include a bug or two).

3. Run the review:
   ```bash
   chmod +x review-changes.sh
   ./review-changes.sh
   ```

4. Evaluate the quality of the review:
   - Did Claude catch the intentional bugs?
   - Were the suggestions actionable?
   - Was the format useful?

5. Iterate on the prompt to improve review quality.

**Bonus:** Convert this script into a GitHub Actions workflow file (`.github/workflows/claude-review.yml`) that triggers on pull requests.

**Success Criteria:** The script produces a structured, actionable code review for any set of changes.

---

## 10. Key Takeaways

1. **Hooks extend Claude Code's behavior** by letting you inject custom shell commands at specific points in the tool execution lifecycle — before tools run, after they complete, when prompts are submitted, and when notifications are sent.

2. **PreToolExecution hooks are your gatekeepers.** They can block dangerous actions, enforce file protection rules, and create audit trails — all before any action takes effect. A non-zero exit code blocks the tool.

3. **PostToolExecution hooks are your quality pipeline.** Use them for auto-formatting, linting, running related tests, and sending notifications. They cannot block (the tool already ran), but they ensure quality after every change.

4. **Hooks use simple shell commands.** There is no special language or framework to learn. If you can write a bash one-liner, you can write a hook. Use standard tools like `grep`, `echo`, and exit codes.

5. **The matcher field is a regex against tool names.** Use `"Bash"` for shell commands, `"Write|Edit"` for file modifications, and `".*"` for all tools. Omit the matcher to match everything.

6. **Claude Code integrates into CI/CD pipelines** through its headless mode (`-p` flag). Combined with `--dangerously-skip-permissions` and `--output-format json`, it becomes a powerful component in GitHub Actions, GitLab CI, and any shell-based pipeline.

7. **Custom workflow scripts** combine Claude Code with shell logic to create powerful development patterns: review-fix-commit loops, TDD workflows, migration assistants, and health checks.

8. **Debug hooks by logging to files.** Use `>> /tmp/claude-hook-debug.log` to trace hook execution. Test hook commands in isolation by setting environment variables manually before adding them to your configuration.

9. **Keep hooks fast.** PreToolExecution hooks add latency to every tool call. Use simple shell builtins and save heavy operations (formatting, linting) for PostToolExecution hooks.

10. **Layer your hooks across settings levels.** User-level hooks apply everywhere, project-level hooks are shared with your team, and local hooks are your personal preferences. They all merge and execute together.

---

## 11. Next Module

You now have the tools to extend Claude Code's behavior with hooks and integrate it into automated workflows. In the next module, we put everything together by building real-world projects from start to finish.

**[Module 9: Real-World Projects >>>](../module-09-real-world-projects/README.md)**

---

<div align="center">

**[<<< Module 7: Skills & Automation](../module-07-skills-automation/README.md)** | **[Course Home](../../README.md)** | **[Module 9: Real-World Projects >>>](../module-09-real-world-projects/README.md)**

</div>
