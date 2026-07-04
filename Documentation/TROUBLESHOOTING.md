# Troubleshooting

### Problem: API Hooks or Schemas are out of sync
**Cause:** Modifications were made to `openapi.yaml` without regenerating the clients.
**Solution:** Run `pnpm --filter @workspace/api-spec run codegen` to update Orval hooks and Zod schemas.

### Problem: MediaPipe fails to load in the browser
**Cause:** The WASM binary or model failed to download from the CDN, or the browser does not support WebGL/WASM.
**Solution:** Ensure the client has an active internet connection. Check browser console for CORS or CSP blocks.

### Problem: Database connection errors
**Cause:** Invalid `DATABASE_URL` or missing tables.
**Solution:** Verify your PostgreSQL server is running. Ensure you ran `pnpm --filter @workspace/db run push` to sync the Drizzle schema.

### Problem: Frontend fails to authenticate requests
**Cause:** JWT is missing from `localStorage` or has expired.
**Solution:** Clear localStorage and log in again. Ensure `setAuthTokenGetter` is correctly initializing during React bootstrap.
