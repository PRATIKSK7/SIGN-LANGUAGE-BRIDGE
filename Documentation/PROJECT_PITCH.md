# Project Pitch

## 30-Second Elevator Pitch
"Sign Language Bridge is a real-time web app that translates ASL gestures into spoken text. Instead of relying on slow cloud servers, I built the AI to run entirely in the browser using WebAssembly. It's built on a modern TypeScript monorepo using React, Express, and PostgreSQL, ensuring zero-latency translations and total user privacy."

## 2-Minute Interview Explanation
"I built Sign Language Bridge to solve the communication gap for ASL users. The biggest technical challenge was latency—sending video frames to a backend for processing is too slow for real-time conversation. To solve this, I integrated Google's MediaPipe directly into the React frontend. The AI processes the webcam feed locally using the device's GPU, which is incredibly fast and secure since video never leaves the computer.

On the backend, I wanted enterprise-grade reliability, so I set up a `pnpm` monorepo. I wrote an OpenAPI spec that automatically generates my React Query hooks for the frontend and my Zod validation schemas for the Express backend. This guarantees that my API contract is strictly typed from the database, through the network, all the way to the UI."

## 5-Minute Technical Walkthrough
*(Expand on the 2-minute pitch by detailing the database schema in Drizzle ORM, the gesture debouncing logic to prevent spamming the backend, and how JWT authentication is handled in local storage).*
