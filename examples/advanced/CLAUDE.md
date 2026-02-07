# Example CLAUDE.md — Advanced Enterprise Project

> This is an example CLAUDE.md for a large-scale enterprise application.

## Project Overview

Cloud-native SaaS platform for project management. Multi-tenant architecture
with real-time collaboration, role-based access control, and plugin system.

## Architecture

```
┌──────────────────────────────────────────────────┐
│                    CDN / Edge                      │
└────────────────────┬─────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────┐
│              API Gateway (Kong)                    │
│         Rate Limiting / Auth / Routing             │
└────┬──────────┬──────────┬───────────┬───────────┘
     │          │          │           │
┌────▼───┐ ┌───▼────┐ ┌───▼────┐ ┌───▼─────┐
│  Auth  │ │Project │ │  Real  │ │ Plugin  │
│Service │ │Service │ │ Time   │ │ Service │
│(Nest)  │ │(Nest)  │ │(WS)   │ │(Nest)   │
└───┬────┘ └───┬────┘ └───┬────┘ └───┬─────┘
    │          │          │           │
┌───▼──────────▼──────────▼───────────▼─────┐
│            Message Queue (Redis Streams)    │
└──────────────────┬────────────────────────┘
                   │
    ┌──────────────┼──────────────┐
┌───▼────┐   ┌────▼────┐   ┌────▼────┐
│PostgreSQL│  │  Redis  │   │   S3    │
│(Primary) │  │ (Cache) │   │(Files)  │
└──────────┘  └─────────┘   └─────────┘
```

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind, Radix UI, TanStack Query
- **Backend**: NestJS, TypeScript, Prisma, PostgreSQL, Redis
- **Real-time**: WebSocket with Socket.io
- **Auth**: OAuth2 + SAML SSO, RBAC with Casbin
- **Queue**: Redis Streams for async jobs
- **Storage**: AWS S3 for file uploads
- **Monitoring**: OpenTelemetry, Grafana, Prometheus
- **CI/CD**: GitHub Actions, ArgoCD, Kubernetes
- **Testing**: Vitest, Playwright, k6 (load testing)

## Monorepo Structure

```
packages/
├── web/                    # Next.js frontend
├── api-gateway/            # Kong configuration
├── services/
│   ├── auth/               # Authentication & authorization
│   ├── projects/           # Project management core
│   ├── realtime/           # WebSocket server
│   └── plugins/            # Plugin system
├── shared/
│   ├── types/              # Shared TypeScript types
│   ├── utils/              # Shared utilities
│   └── prisma/             # Database schema
├── infrastructure/
│   ├── docker/             # Docker configurations
│   ├── k8s/                # Kubernetes manifests
│   └── terraform/          # Infrastructure as code
└── tools/
    ├── scripts/            # Build and deployment scripts
    └── generators/         # Code generators
```

## Commands

```bash
# Development
pnpm dev                    # Start all services
pnpm dev:web                # Frontend only
pnpm dev:api                # Backend services only

# Building
pnpm build                  # Build all packages
pnpm build:web              # Build frontend
pnpm build:services         # Build all services

# Testing
pnpm test                   # Run all unit tests
pnpm test:e2e               # Run Playwright e2e tests
pnpm test:load              # Run k6 load tests
pnpm test:integration       # Run integration tests

# Database
pnpm db:migrate             # Run Prisma migrations
pnpm db:seed                # Seed development data
pnpm db:studio              # Open Prisma Studio

# Infrastructure
pnpm docker:up              # Start Docker Compose
pnpm docker:down            # Stop Docker Compose

# Code Quality
pnpm lint                   # Lint all packages
pnpm format                 # Format all packages
pnpm typecheck              # TypeScript type checking
```

## Code Style & Conventions

### Architecture Principles
- Domain-Driven Design (DDD) for service boundaries
- CQRS for complex read/write operations
- Event sourcing for audit trail
- Repository pattern for data access
- Dependency injection via NestJS

### TypeScript
- Strict mode enabled, no `any` type
- Use branded types for IDs: `type UserId = string & { __brand: 'UserId' }`
- Prefer discriminated unions over optional fields
- Use `Result<T, E>` pattern instead of throwing for business logic errors

### API Design
- REST for CRUD, GraphQL for complex queries
- API versioning: /api/v1/resource
- Pagination: cursor-based for lists
- Error format: `{ code: string, message: string, details?: Record<string, any> }`

### Database
- All queries through Prisma, no raw SQL except for migrations
- Soft delete for all entities (deletedAt field)
- Multi-tenant: tenant_id column on all tables
- Indexes on all foreign keys and frequently queried fields

### Testing
- Unit tests: >80% coverage for business logic
- Integration tests: All API endpoints
- E2E tests: Critical user flows
- Load tests: Run before each release

### Security
- OWASP Top 10 compliance required
- All inputs validated with Zod
- SQL injection prevention via Prisma
- XSS prevention via Next.js defaults + DOMPurify
- CSRF tokens on all mutations
- Rate limiting on all endpoints
- Audit logging for all admin operations

## DO NOT

- Do NOT use `any` type — use `unknown` and narrow
- Do NOT access database directly from controllers
- Do NOT store secrets in code — use environment variables
- Do NOT skip writing tests for new features
- Do NOT modify shared types without updating all consumers
- Do NOT push directly to main — always create a PR
- Do NOT use `console.log` — use the logger service
