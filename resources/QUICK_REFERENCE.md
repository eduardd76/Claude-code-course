# Claude Code Quick Reference Card

## Installation

```bash
npm install -g @anthropic-ai/claude-code
```

## Starting Claude Code

```bash
claude                          # Interactive mode
claude "your prompt"            # Interactive with initial prompt
claude -p "your prompt"         # Non-interactive (print) mode
claude -c                       # Continue last conversation
claude --resume                 # Resume a specific conversation
```

## Essential Flags

| Flag | Description |
|------|-------------|
| `-p "prompt"` | Non-interactive/print mode |
| `-c` / `--continue` | Continue last conversation |
| `--resume` | Resume a conversation |
| `--model sonnet` | Select model (sonnet/opus) |
| `--output-format json` | Output as JSON |
| `--output-format text` | Output as plain text |
| `--verbose` | Verbose logging |
| `--max-turns N` | Limit agent turns |
| `--dangerously-skip-permissions` | Skip permission prompts |

## Slash Commands

| Command | Description |
|---------|-------------|
| `/help` | Show help |
| `/init` | Initialize CLAUDE.md |
| `/compact` | Compress conversation context |
| `/clear` | Clear conversation history |
| `/cost` | Show token usage and costs |
| `/model` | Switch Claude model |
| `/permissions` | Manage tool permissions |
| `/memory` | View/edit CLAUDE.md |
| `/bug` | Report a bug |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Escape` | Cancel current operation |
| `Ctrl+C` | Interrupt / Exit |
| `Up/Down` | Navigate history |
| `Tab` | Autocomplete |

## Piping & Scripting

```bash
# Pipe input
cat file.txt | claude -p "summarize this"
echo "code" | claude -p "review this code"
git diff | claude -p "review these changes"

# Pipe output
claude -p "list bugs" --output-format json | jq .
claude -p "generate report" > report.md

# Chain commands
claude -p "find bugs" && claude -p "fix the bugs"
```

## CLAUDE.md Template

```markdown
# Project Name

## Architecture
- Brief description of the project architecture

## Commands
- Build: `npm run build`
- Test: `npm test`
- Lint: `npm run lint`

## Code Style
- Key coding conventions

## Important Files
- Key file paths and their purposes
```

## MCP Server Management

```bash
claude mcp add <name> -- <command> [args...]    # Add MCP server
claude mcp list                                   # List MCP servers
claude mcp remove <name>                          # Remove MCP server
```

## Custom Skills (Slash Commands)

Place markdown files in `.claude/commands/`:

```
.claude/commands/review.md      → /review
.claude/commands/test-fix.md    → /test-fix
.claude/commands/deploy.md      → /deploy
```

Use `$ARGUMENTS` in skills to accept parameters.

## Configuration Files

```
.claude/
├── settings.json       # Project settings (hooks, permissions, MCP)
├── commands/           # Custom slash commands
│   ├── review.md
│   └── deploy.md
└── settings.local.json # Local overrides (don't commit)

~/.claude/
├── settings.json       # User-level settings
└── commands/           # User-level slash commands
```

## Common Workflows

```bash
# Morning: Catch up on changes
claude "summarize changes since yesterday"

# Development: Implement a feature
claude "implement user search following existing patterns"

# Debugging: Fix an issue
claude "the app crashes when clicking submit — here's the error: [paste]"

# Review: Check your work
claude "review my changes for bugs and security issues"

# Testing: Ensure quality
claude "run tests and fix any failures"

# End of day: Commit
claude "commit my changes with a descriptive message"
```

## Environment Variables

```bash
export ANTHROPIC_API_KEY=sk-ant-...  # Required: API key
export CLAUDE_CODE_MODEL=sonnet       # Optional: Default model
```

## Tips

1. Be specific in prompts — mention file paths and line numbers
2. Use /compact regularly to save context
3. Include error messages verbatim when debugging
4. Create project-specific skills for repeated tasks
5. Use CLAUDE.md to set project context persistently
6. Review AI-generated code before committing
7. Use --continue to maintain conversation state
8. Break large tasks into smaller, focused prompts
