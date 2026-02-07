Review the current git diff for the following categories:

## 1. Bugs
- Logic errors and off-by-one errors
- Null/undefined handling issues
- Race conditions or async problems
- Missing error handling

## 2. Security
- SQL injection vulnerabilities
- XSS vulnerabilities
- Hardcoded secrets or credentials
- Authentication/authorization gaps

## 3. Performance
- N+1 query patterns
- Unnecessary re-renders (React)
- Memory leaks
- Missing database indexes

## 4. Code Quality
- DRY violations (duplicated code)
- Unclear variable/function naming
- Missing or incorrect types
- Overly complex functions (should be split)

## Output Format

For each issue found, output:

**[CRITICAL/WARNING/SUGGESTION]** `file:line` — Description of the issue and how to fix it.

If no issues are found, say "Code review passed — no issues found."
