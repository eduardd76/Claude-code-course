Execute the deployment workflow for: $ARGUMENTS

## Supported Targets
- `staging` — Deploy to staging environment
- `production` — Deploy to production (requires extra verification)

## Deployment Steps

### Pre-deployment Checks
1. Ensure all tests pass: `npm test`
2. Ensure linting passes: `npm run lint`
3. Ensure build succeeds: `npm run build`
4. Check for uncommitted changes: `git status`
5. Verify we're on the correct branch

### Deploy to Staging
```bash
npm run deploy:staging
```

### Deploy to Production
**IMPORTANT**: Only deploy to production if:
- All pre-deployment checks pass
- Current branch is `main`
- Latest commit has been reviewed and approved

```bash
npm run deploy:production
```

### Post-deployment
1. Run smoke tests: `npm run test:smoke`
2. Check application health endpoint
3. Report deployment status

## If Deployment Fails
- Do NOT retry automatically
- Report the error and suggest fixes
- Check logs for details
