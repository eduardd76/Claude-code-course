Create a new API endpoint for: $ARGUMENTS

## Steps

1. **Route**: Create the route handler following our existing pattern
   - Location: `src/routes/` or `src/controllers/`
   - Follow RESTful conventions (GET, POST, PUT, DELETE)

2. **Validation**: Add input validation using Zod
   - Validate request body, query params, and URL params
   - Return 400 with clear error messages for invalid input

3. **Service Layer**: Implement business logic in a service
   - Location: `src/services/`
   - Keep controllers thin, services thick
   - Handle all edge cases

4. **Database**: Add any needed database queries
   - Use existing ORM patterns (Prisma/TypeORM)
   - Add necessary migrations if schema changes needed

5. **Tests**: Write comprehensive tests
   - Test success cases
   - Test validation errors (400)
   - Test not found cases (404)
   - Test authorization (401/403)
   - Test server errors (500)

6. **Documentation**: Update API docs if they exist

## Conventions
- Response format: `{ data: T }` for success, `{ error: string, details?: any }` for errors
- Use appropriate HTTP status codes
- Add request logging middleware
- Follow existing file naming patterns
