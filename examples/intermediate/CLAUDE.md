# Example CLAUDE.md — Intermediate Full-Stack Project

> This is an example CLAUDE.md for a full-stack application with multiple services.

## Project Overview

E-commerce platform with a React frontend, Node.js API, and PostgreSQL database.
Uses microservice architecture with separate services for auth, products, and orders.

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   API Gateway │────▶│   Services   │
│  (React/TS)  │     │   (Express)   │     │              │
└─────────────┘     └──────────────┘     ├──────────────┤
                                          │ Auth Service  │
                                          │ Product Svc   │
                                          │ Order Service │
                                          └──────┬───────┘
                                                 │
                                          ┌──────▼───────┐
                                          │  PostgreSQL   │
                                          │   Database    │
                                          └──────────────┘
```

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, React Query, Zustand
- **Backend**: Node.js 20, Express, TypeScript
- **Database**: PostgreSQL 16 with Prisma ORM
- **Auth**: JWT with refresh tokens, bcrypt
- **Testing**: Vitest (unit), Playwright (e2e)
- **Infrastructure**: Docker Compose, GitHub Actions CI/CD

## Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components (route-level)
│   ├── hooks/          # Custom React hooks
│   ├── stores/         # Zustand state stores
│   ├── services/       # API client functions
│   ├── types/          # TypeScript type definitions
│   └── utils/          # Utility functions
backend/
├── src/
│   ├── services/
│   │   ├── auth/       # Authentication service
│   │   ├── products/   # Product catalog service
│   │   └── orders/     # Order management service
│   ├── middleware/      # Express middleware
│   ├── prisma/         # Database schema and migrations
│   └── shared/         # Shared utilities and types
```

## Commands

### Frontend
- **Dev**: `cd frontend && npm run dev`
- **Build**: `cd frontend && npm run build`
- **Test**: `cd frontend && npm test`
- **E2E**: `cd frontend && npx playwright test`

### Backend
- **Dev**: `cd backend && npm run dev`
- **Build**: `cd backend && npm run build`
- **Test**: `cd backend && npm test`
- **Migrate**: `cd backend && npx prisma migrate dev`

### Full Stack
- **Docker**: `docker compose up -d`
- **All Tests**: `npm run test:all` (from root)

## Code Style

### Frontend
- Functional components only, no class components
- Use React Query for server state, Zustand for client state
- Components follow the pattern: ComponentName/index.tsx + ComponentName.test.tsx
- Use Tailwind CSS utility classes, avoid custom CSS
- All components must have TypeScript props interface

### Backend
- Clean Architecture: Controller → Service → Repository
- All services use dependency injection
- Database access only through Prisma repositories
- Validate all inputs with Zod schemas
- Use custom AppError class for error handling

### Git
- Branch naming: feature/description, fix/description, chore/description
- Commit format: "type(scope): description" (conventional commits)
- Always create PR, never push directly to main
- Squash merge PRs

## Environment Variables

```bash
# Backend
DATABASE_URL=postgresql://user:pass@localhost:5432/ecommerce
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
REDIS_URL=redis://localhost:6379

# Frontend
VITE_API_URL=http://localhost:3001
```

## Important Notes

- NEVER commit .env files
- Always run migrations before testing database changes
- Frontend and backend must be running for e2e tests
- Rate limiting is enabled in production — be careful with bulk operations
