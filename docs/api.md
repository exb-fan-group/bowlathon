# API

The zod schemas in [`shared/src/api/`](../shared/src/api/) are the contract. The backend validates request bodies with them and the frontend takes its types from them, so a change breaks the build on whichever side is behind. Update this table in the same PR as the endpoint.

## Errors

Every error body is `{ "error": { "code": "...", "message": "..." } }`. Codes live in [`shared/src/api/errors.ts`](../shared/src/api/errors.ts):

| Code                  | Status | When                                                                         |
| --------------------- | ------ | ---------------------------------------------------------------------------- |
| `VALIDATION_FAILED`   | 400    | Body fails its schema or isn't valid JSON, or the request isn't sent as JSON |
| `UNAUTHENTICATED`     | 401    | No valid login or seat token                                                 |
| `INVALID_CREDENTIALS` | 401    | Wrong username or password                                                   |
| `FORBIDDEN`           | 403    | Logged in, but not allowed (see the permissions table in architecture.md)    |
| `NOT_FOUND`           | 404    | No such endpoint or record                                                   |
| `USERNAME_TAKEN`      | 409    | Someone already has that username, ignoring capitals                         |
| `VERSION_CONFLICT`    | 409    | `baseVersion` is stale. The body also holds the current `game`               |
| `SESSION_ENDED`       | 409    | The session ended, so its games are final                                    |
| `RATE_LIMITED`        | 429    | Too many tries from this IP address                                          |
| `INTERNAL`            | 500    | Server bug. Details are in the API logs, never in the response               |

## Endpoints

Every request except `GET` needs `Content-Type: application/json`, even if it doesn't have a body. `apiFetch` in the frontend already sends it.

| Method | Path               | Who              | Request  | Response                                       | Errors                                |
| ------ | ------------------ | ---------------- | -------- | ---------------------------------------------- | ------------------------------------- |
| GET    | `/api/health`      | anyone           |          | `{ ok: true }`                                 |                                       |
| POST   | `/api/auth/signup` | anyone           | `SignUp` | `201` with `Caller`, and sets the login cookie | `USERNAME_TAKEN`, `RATE_LIMITED`      |
| POST   | `/api/auth/login`  | anyone           | `LogIn`  | `Caller`, and sets the login cookie            | `INVALID_CREDENTIALS`, `RATE_LIMITED` |
| POST   | `/api/auth/logout` | anyone           |          | `204`. Deletes this device's token and cookie  |                                       |
| GET    | `/api/me`          | account or guest |          | `Caller`                                       | `UNAUTHENTICATED`                     |

Limits for each IP address:

- **Sign-up:** 50 tries per hour, including failed ones.
- **Login:** 20 failed tries per 15 minutes. Successful logins don't count, because everyone at the lane may share one IP address.
