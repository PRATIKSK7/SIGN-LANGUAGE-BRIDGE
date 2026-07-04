# Security Review

## Authentication
- Passwords are securely hashed using `bcryptjs` before storage in the PostgreSQL database.
- Sessions are managed statelessly via JWT (`jsonwebtoken`), which requires a strong `SESSION_SECRET` environment variable in production to prevent token forgery.

## Data Privacy
- MediaPipe AI vision processing executes 100% locally within the client's browser. Webcam video streams are never transmitted over the network or saved to any server, ensuring total user privacy.

## API Security
- Express route handlers are protected by a JWT verification middleware.
- Request payloads are strictly validated at runtime using `Zod` schemas. This prevents injection attacks and ensures the backend only processes strongly typed, expected data structures.
