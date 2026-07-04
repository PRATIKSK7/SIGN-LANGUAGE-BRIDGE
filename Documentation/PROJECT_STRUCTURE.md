# Project Structure

The project is structured as a `pnpm` workspace monorepo.

```
sign-language-bridge/
├── package.json          # Root workspace config
├── pnpm-workspace.yaml   # Workspace definitions
├── tsconfig.base.json    # Shared TypeScript configuration
├── replit.md             # Development instructions
├── lib/                  # Shared Workspace Libraries
│   ├── api-spec/         # OpenAPI contract (openapi.yaml)
│   ├── api-client-react/ # Generated React Query hooks via Orval
│   ├── api-zod/          # Generated Zod validation schemas
│   └── db/               # PostgreSQL schema & Drizzle ORM configs
├── artifacts/            # Executable Workspace Packages
│   ├── api-server/       # Node.js Express 5 Backend
│   │   ├── src/routes/   # REST API endpoint handlers
│   │   └── src/middleware/ # JWT & validation middleware
│   ├── sign-lang/        # React Frontend Application
│   │   ├── src/lib/      # Hand detector, classifier, and TTS logic
│   │   ├── src/hooks/    # Custom React hooks (useAuth, useHandDetection)
│   │   └── src/components/ # React UI components
│   └── mockup-sandbox/   # Prototyping environment
└── scripts/              # Utility scripts for builds and tooling
```
