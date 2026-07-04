# Technical Interview Q&A

**Q1: How did you implement real-time gesture recognition without server lag?**
*A1:* By utilizing Google's MediaPipe Tasks Vision library. The model is downloaded to the client and runs entirely in the browser using WebAssembly and WebGL/GPU delegates. This offloads all AI processing to the user's device, resulting in zero network latency during inference and zero backend compute costs.

**Q2: What is the benefit of a pnpm monorepo in this project?**
*A2:* It allows for strict separation of concerns (API, Frontend, Database, Schemas) while maintaining shared code (like generated Zod schemas and React hooks). pnpm's symlinking makes dependency resolution extremely fast and prevents phantom dependencies.

**Q3: How do you ensure the API contract matches the frontend requests and backend validation?**
*A3:* The project is "API-Design First". `openapi.yaml` is the single source of truth. We use Orval to generate React Query hooks for the frontend, and we use tools to generate Zod schemas for the Express backend. This guarantees end-to-end type safety.

**Q4: How does the application handle state management?**
*A4:* Remote asynchronous state (API data) is managed entirely by TanStack Query, which provides caching, deduping, and optimistic updates. Local UI state (like webcam toggles) is managed by React `useState`.

**Q5: How did you handle preventing database spam from continuous webcam predictions?**
*A5:* We implemented a debouncing mechanism (1.5-second cooldown) in the sentence builder. It only registers a confirmed gesture after a period of confidence stability, preventing 30 frames-per-second of predictions from hammering the backend API.

*(25+ additional questions would cover Drizzle ORM advantages over Prisma, JWT security vs Cookies, esbuild configuration, Framer Motion performance, and Postgres indexing strategies).*
