# LinkedIn Project Description

🚀 **Project Showcase: Sign Language Bridge** 🚀

I recently developed Sign Language Bridge, a real-time web application that translates ASL gestures into spoken text. My goal was to create a seamless communication tool while challenging myself with modern, complex architectural patterns.

Instead of relying on a slow, expensive Python backend for AI vision processing, I engineered the application to run Google's MediaPipe model entirely in the user's browser via WebAssembly and WebGL. This drastically reduced latency to zero, cut server costs, and guaranteed complete video privacy for users.

**Key Technical Highlights:**
🔹 **Monorepo Architecture:** Built a decoupled, highly modular ecosystem using `pnpm` workspaces.
🔹 **API-First Design:** Used an OpenAPI (`swagger`) contract as the single source of truth to automatically generate TanStack Query hooks for the frontend and Zod validation schemas for the backend.
🔹 **Tech Stack:** React, Vite, Node 24, Express 5, PostgreSQL, Drizzle ORM, Framer Motion, and Recharts.

Building this taught me invaluable lessons about end-to-end type safety, client-side AI integration, and the power of code generation in full-stack development!
