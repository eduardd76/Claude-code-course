#!/bin/bash
# tdd-loop.sh — Test-Driven Development with Claude Code
#
# This script implements a TDD workflow:
# 1. Write a failing test (Red)
# 2. Implement code to pass the test (Green)
# 3. Refactor while keeping tests green (Refactor)
#
# Usage: ./tdd-loop.sh "feature description"
# Example: ./tdd-loop.sh "add a function that validates email addresses"
#
# Requirements:
# - Claude Code installed
# - ANTHROPIC_API_KEY set
# - npm test configured in package.json

set -euo pipefail

FEATURE="${1:?Usage: ./tdd-loop.sh 'feature description'}"

echo "=== TDD Loop: ${FEATURE} ==="
echo ""

# Step 1: RED — Write a failing test
echo "--- Step 1: RED (Write failing test) ---"
claude -p "Write a test for this feature: ${FEATURE}

Requirements:
- Use the existing test framework (check package.json)
- Write descriptive test names
- Cover the main success case and at least 2 edge cases
- The test should FAIL because the implementation doesn't exist yet
- Put the test in the appropriate test directory following existing patterns

Only create the test file, do NOT implement the feature yet." --dangerously-skip-permissions

echo ""
echo "Running tests (should fail)..."
npm test 2>&1 || true
echo ""

# Step 2: GREEN — Make the test pass
echo "--- Step 2: GREEN (Implement to pass) ---"
claude -p "The tests I just wrote are failing. Implement the MINIMUM code needed to make all tests pass.

Rules:
- Write the simplest implementation that passes
- Don't over-engineer
- Don't add features beyond what's tested
- Follow existing code patterns and conventions" --dangerously-skip-permissions

echo ""
echo "Running tests (should pass)..."
npm test
echo ""

# Step 3: REFACTOR — Clean up while keeping tests green
echo "--- Step 3: REFACTOR (Clean up) ---"
claude -p "Refactor the implementation I just wrote while keeping all tests passing.

Consider:
- Remove any code duplication
- Improve naming clarity
- Simplify complex logic
- Ensure proper error handling
- Follow project coding conventions

After refactoring, run the tests to verify they still pass." --dangerously-skip-permissions

echo ""
echo "Final test run..."
npm test
echo ""

echo "=== TDD Loop Complete ==="
echo "Feature implemented: ${FEATURE}"
