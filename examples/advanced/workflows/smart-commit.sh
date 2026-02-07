#!/bin/bash
# smart-commit.sh — AI-powered git commit workflow
#
# This script:
# 1. Shows you the staged changes
# 2. Uses Claude Code to review them
# 3. Generates an appropriate commit message
# 4. Commits with your approval
#
# Usage: ./smart-commit.sh
#
# Requirements:
# - Claude Code installed
# - ANTHROPIC_API_KEY set
# - Changes staged with `git add`

set -euo pipefail

# Check for staged changes
STAGED=$(git diff --cached --stat)
if [ -z "$STAGED" ]; then
    echo "No staged changes found. Stage your changes first:"
    echo "  git add <files>"
    exit 1
fi

echo "=== Staged Changes ==="
echo "$STAGED"
echo ""

# Get the full diff
DIFF=$(git diff --cached)

# Step 1: Quick review
echo "=== AI Review ==="
REVIEW=$(claude -p "Quick review of these staged changes. Flag any critical issues in 3 lines or less:

\`\`\`diff
${DIFF}
\`\`\`" --output-format text)

echo "$REVIEW"
echo ""

# Step 2: Generate commit message
echo "=== Suggested Commit Message ==="
COMMIT_MSG=$(claude -p "Generate a conventional commit message for these changes. Use the format 'type(scope): description'. Keep it under 72 characters. Return ONLY the commit message, nothing else.

\`\`\`diff
${DIFF}
\`\`\`" --output-format text)

echo "$COMMIT_MSG"
echo ""

# Step 3: Ask for approval
read -p "Commit with this message? (y/n/e for edit) " -n 1 -r
echo ""

case "$REPLY" in
    [Yy])
        git commit -m "$COMMIT_MSG"
        echo "Committed successfully!"
        ;;
    [Ee])
        read -p "Enter your commit message: " CUSTOM_MSG
        git commit -m "$CUSTOM_MSG"
        echo "Committed with custom message!"
        ;;
    *)
        echo "Commit cancelled."
        exit 0
        ;;
esac
