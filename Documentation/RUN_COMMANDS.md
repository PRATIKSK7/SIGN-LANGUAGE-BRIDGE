# Run Commands

All commands should be executed from the `sign-language-bridge` workspace root.

## Development Servers
- Start API Server (Port 8080): `pnpm --filter @workspace/api-server run dev`
- Start Frontend (Port 18367): `pnpm --filter @workspace/sign-lang run dev`

## Build & Validation
- Full Typecheck: `pnpm run typecheck`
- Build All Packages: `pnpm run build`

## Database
- Push Drizzle Schema: `pnpm --filter @workspace/db run push`

## Code Generation
- Regenerate API Hooks & Schemas: `pnpm --filter @workspace/api-spec run codegen`
