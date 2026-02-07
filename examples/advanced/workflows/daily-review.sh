#!/bin/bash
# daily-review.sh — Automated daily code review with Claude Code
#
# Usage: ./daily-review.sh [days_back]
# Example: ./daily-review.sh 1  (review last 1 day of changes)
#
# Requirements:
# - Claude Code installed (npm install -g @anthropic-ai/claude-code)
# - ANTHROPIC_API_KEY environment variable set
# - Git repository

set -euo pipefail

DAYS_BACK="${1:-1}"
OUTPUT_DIR="./reviews"
TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
OUTPUT_FILE="${OUTPUT_DIR}/review-${TIMESTAMP}.md"

# Create output directory
mkdir -p "$OUTPUT_DIR"

echo "=== Daily Code Review ==="
echo "Reviewing changes from the last ${DAYS_BACK} day(s)..."

# Get the diff for the time period
DIFF=$(git log --since="${DAYS_BACK} days ago" --oneline --stat)

if [ -z "$DIFF" ]; then
    echo "No changes found in the last ${DAYS_BACK} day(s)."
    exit 0
fi

echo "Changes found:"
echo "$DIFF"
echo ""

# Run Claude Code review
echo "Running AI review..."
claude -p "Review the git changes from the last ${DAYS_BACK} day(s).

\`\`\`
$(git diff HEAD~$(git log --since="${DAYS_BACK} days ago" --oneline | wc -l)..HEAD)
\`\`\`

Provide a structured review covering:
1. **Summary**: What changed and why (infer from commit messages and code)
2. **Bugs**: Any potential bugs introduced
3. **Security**: Any security concerns
4. **Performance**: Any performance implications
5. **Suggestions**: Improvements to consider

Format as Markdown." --output-format text > "$OUTPUT_FILE"

echo ""
echo "Review saved to: $OUTPUT_FILE"
echo ""
cat "$OUTPUT_FILE"
