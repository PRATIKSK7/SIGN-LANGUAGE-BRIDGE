# API Documentation

The REST API is strictly defined by `lib/api-spec/openapi.yaml`. Below is a summary of the core endpoints managed by the Express 5 API Server.

## Authentication
- `POST /api/auth/register`: Registers a new user. Hashes password using bcrypt.
- `POST /api/auth/login`: Authenticates a user and returns a signed JWT.

## Predictions
- `GET /api/predictions`: Fetches a paginated history of the user's ASL predictions.
  - *Auth Required:* Yes
- `POST /api/predictions`: Saves a new recognized gesture/sentence.
  - *Body:* Gesture text, confidence score.
  - *Auth Required:* Yes
- `DELETE /api/predictions/:id`: Deletes a specific prediction from history.
  - *Auth Required:* Yes
- `DELETE /api/predictions`: Bulk deletes predictions (clears history).
  - *Auth Required:* Yes

## Analytics & Settings
- `GET /api/analytics/summary`: Retrieves aggregated statistics (total gestures, average confidence) for dashboard charts.
  - *Auth Required:* Yes
- `GET /api/user/settings`: Fetches the current user's preferences (language, auto-speak).
  - *Auth Required:* Yes
- `PUT /api/user/settings`: Updates user preferences.
  - *Auth Required:* Yes
