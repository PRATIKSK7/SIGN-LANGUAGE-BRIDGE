# Interview Guide

When presenting Sign Language Bridge in an interview, focus on these three core pillars:

## 1. Client-Side AI (Performance & Privacy)
Emphasize that you chose to run MediaPipe in the browser via WebAssembly rather than sending frames to a Python backend. Explain that this architecture decision eliminated server latency, drastically reduced hosting costs, and ensured complete user privacy (video never leaves the device).

## 2. API-First Monorepo Architecture
Highlight the `pnpm` workspace setup. Discuss how maintaining a single `openapi.yaml` file acts as the source of truth, automatically generating frontend React Query hooks (via Orval) and backend validation schemas (via Zod). This demonstrates a deep understanding of maintaining type safety across the network boundary in enterprise applications.

## 3. Full-Stack Data Flow
Walk the interviewer through the lifecycle of a request: From capturing a frame, running the GPU delegate for inference, debouncing the result in React, updating TanStack Query cache, sending a JWT authenticated request to Express, validating it with Zod, and finally writing to PostgreSQL via Drizzle ORM.
