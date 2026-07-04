# Future Improvements

## Scalability
- **Dockerization:** Create a `Dockerfile` and `docker-compose.yml` to containerize the Node API and PostgreSQL database, streamlining deployments to AWS ECS or Google Cloud Run.
- **Caching:** Implement Redis caching on the backend for the `/api/analytics/summary` endpoint to reduce database load if the application scales to thousands of concurrent users.

## AI Improvements
- **Custom Model Training:** Currently, the app relies on the pre-trained MediaPipe Gesture Recognizer. A future iteration could include a custom TensorFlow Lite model trained on a larger, more diverse dataset of ASL signs (including dynamic signs that require motion tracking).

## User Experience
- **WebSocket Integration:** Replace standard REST endpoints with WebSockets for collaborative, multi-user real-time sign language translation rooms.

## Security
- **HttpOnly Cookies:** Migrate JWT storage from `localStorage` to secure, HttpOnly cookies to mitigate Cross-Site Scripting (XSS) attacks.
