# Deployment Guide

## Prerequisites
- Node.js 24+
- pnpm package manager
- PostgreSQL Database (local or cloud)

## Backend Deployment (API Server)
1. Set Environment Variables:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `SESSION_SECRET`: A secure random string for signing JWTs.
2. Build the project:
   `pnpm run build`
3. Push database schema migrations:
   `pnpm --filter @workspace/db run push`
4. Start the Node process:
   `pnpm --filter @workspace/api-server run start` (or execute the built CJS bundle)

## Frontend Deployment (React App)
1. Set Environment Variables:
   - `VITE_API_BASE_URL`: The URL of your deployed backend.
2. Build the frontend:
   `pnpm --filter @workspace/sign-lang run build`
3. The resulting `/dist` folder can be hosted on any static web host (Vercel, Netlify, AWS S3, Nginx).
