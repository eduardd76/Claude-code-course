Run the test suite and fix any failures.

## Steps

1. Run the tests: `npm test`
2. If all tests pass, report success and stop.
3. If tests fail:
   a. Read the failing test to understand what it expects
   b. Read the source code being tested
   c. Fix the **source code** (not the test) to make it pass
   d. Run the tests again to verify the fix
   e. Repeat until all tests pass

## Rules

- Do NOT modify test files unless the test itself has a clear bug
- Do NOT skip or disable failing tests
- Fix the root cause, not just the symptom
- If a fix might affect other code, run the full test suite
- Keep fixes minimal — don't refactor unrelated code
