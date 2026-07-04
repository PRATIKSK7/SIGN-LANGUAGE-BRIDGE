# Architecture

## Overall System Architecture
Sign Language Bridge is designed as a modern, decoupled monorepo web application using `pnpm` workspaces. The architecture is split between a React-based frontend that performs intensive AI vision processing on the client side, and a Node.js/Express backend that handles data persistence and authentication.

```mermaid
graph TD
    Client[Web Browser Client] -->|MediaPipe AI| Webcam[Webcam Feed]
    Client -->|HTTP REST/JSON| API[Express API Server]
    API -->|SQL| DB[(PostgreSQL Database)]
    Client -->|CDN Fetch| ModelCDN[MediaPipe Model CDN]
```

## Frontend Architecture
- **Framework:** React + Vite
- **State Management:** TanStack Query for remote state, Context API for local auth state.
- **Vision AI Pipeline:** The client fetches the MediaPipe WASM binary and model from a CDN, executing the GestureRecognizer using WebGL (GPU delegate) in the browser. This eliminates server-side latency and reduces backend compute costs to zero for inference.
- **Routing:** Wouter
- **Data Visualization:** Recharts for historical analytics.

## Backend Architecture
- **Framework:** Express 5 on Node.js 24
- **ORM:** Drizzle ORM
- **API Spec Driven:** The entire backend contract is defined via `openapi.yaml`. Route handlers use generated Zod schemas to guarantee runtime validation matches the OpenAPI contract.
- **Stateless Auth:** JSON Web Tokens (JWT) are verified via Express middleware on protected routes.

## AI Inference Pipeline
The inference pipeline is entirely client-side. The webcam stream is sampled frame-by-frame, passed to the MediaPipe `GestureRecognizer`, and mapped to corresponding ASL vocabulary in `gestureClassifier.ts`. The sentence builder debounces predictions to avoid spamming the backend database.
