# Observability & Modular Express API Architecture

A RESTful backend service built with **Express.js** and **TypeScript**, structured around a clean
three-layer architecture (Routes → Controllers → Services).

The project demonstrates two custom middleware implementations:

- **Observability middleware** — logs every incoming request with an ISO 8601 timestamp, HTTP
  method, URL path, response status code, and total processing time in milliseconds.
- **Security middleware (`requireAPIKey`)** — validates the `x-api-key` request header and rejects
  unauthorized requests with a `401 Unauthorized` JSON error payload.

A mock `users` resource provides full CRUD coverage, and a lightweight HTML page is served from
`public/` so the API can be exercised directly from the browser.

## Technologies

| Technology      | Purpose                                          |
| --------------- | ------------------------------------------------ |
| Node.js         | Runtime environment                              |
| Express.js 4    | HTTP framework, routing, middleware pipeline     |
| TypeScript 5    | Static typing (`strict` mode enabled)            |
| HTML / CSS / JS | Browser-based API tester served as a static page |

No external logging, validation, or database libraries are used — the middleware, validation, and
data layer are implemented from scratch.

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
npm install
```

### Development mode

Runs the server with automatic reload on file changes:

```bash
npm run dev
```

### Production build

```bash
npm run build
```

```bash
npm start
```

The server starts on <http://localhost:3000>. Opening that URL in a browser loads the API tester
page.

### Configuration

Copy `.env.example` to `.env` and adjust as needed:

| Variable   | Default          | Description                               |
| ---------- | ---------------- | ----------------------------------------- |
| `PORT`     | `3000`           | Port the HTTP server listens on           |
| `API_KEY`  | `dev-secret-key` | Expected value of the `x-api-key` header  |
| `NODE_ENV` | `development`    | Includes error details in `500` responses |

## API endpoints

Base URL: `http://localhost:3000`

| Method   | Endpoint         | Auth required | Description                      |
| -------- | ---------------- | ------------- | -------------------------------- |
| `GET`    | `/api/health`    | No            | Service status and uptime        |
| `GET`    | `/api/users`     | Yes           | Retrieve all users               |
| `GET`    | `/api/users/:id` | Yes           | Retrieve a single user by id     |
| `POST`   | `/api/users`     | Yes           | Create a user (`name`, `email`)  |
| `PUT`    | `/api/users/:id` | Yes           | Update a user                    |
| `PATCH`  | `/api/users/:id` | Yes           | Partially update a user          |
| `DELETE` | `/api/users/:id` | Yes           | Delete a user (`204 No Content`) |

Protected endpoints require the header:

```
x-api-key: dev-secret-key
```

### Example requests

```bash
curl -s http://localhost:3000/api/health
```

```bash
curl -s -H "x-api-key: dev-secret-key" http://localhost:3000/api/users
```

```bash
curl -s -X POST http://localhost:3000/api/users -H "x-api-key: dev-secret-key" -H "Content-Type: application/json" -d "{\"name\":\"Grace Hopper\",\"email\":\"grace@example.com\"}"
```

### Response format

Successful responses:

```json
{
  "success": true,
  "data": {
    "id": "c140ecfb-4e00-4512-a4b3-11cc00ac8ce3",
    "name": "Grace Hopper",
    "email": "grace@example.com",
    "createdAt": "2026-08-04T17:57:02.850Z",
    "updatedAt": "2026-08-04T17:57:02.850Z"
  }
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "status": 401,
    "code": "API_KEY_MISSING",
    "message": "Missing 'x-api-key' header."
  }
}
```

Status codes in use: `200`, `201`, `204`, `400` (validation errors and malformed JSON), `401`
(missing or invalid API key), `404` (unknown user or route), `409` (duplicate email), `500`.

## Project structure

```
src/
├── server.ts                          # Entry point: starts the HTTP server
├── app.ts                             # Application setup and middleware pipeline
├── config/
│   └── env.ts                         # Environment-driven configuration
├── routes/
│   ├── index.ts                       # API root router
│   └── user.routes.ts                 # /api/users route definitions
├── controllers/
│   └── user.controller.ts             # Request/response handling
├── services/
│   └── user.service.ts                # Business logic and data access
├── middleware/
│   ├── observability.middleware.ts    # Request logging and timing
│   ├── require-api-key.middleware.ts  # API key validation
│   ├── not-found.middleware.ts        # Unmatched route handling
│   └── error-handler.middleware.ts    # Centralised error responses
├── types/
│   └── user.types.ts                  # Shared type definitions
└── utils/
    ├── http-error.ts                  # Error class carrying an HTTP status
    └── logger.ts                      # Log formatting helper

public/index.html                      # Browser-based API tester
docs/screenshots/                      # Screenshots of the running application
```

### Architectural responsibilities

- **Routes** map URLs to controller functions and contain no logic.
- **Controllers** read the request, delegate to a service, and shape the HTTP response.
- **Services** own validation, business rules, and data access, with no knowledge of `req`/`res`.

Because all data access is isolated in the service layer, replacing the in-memory store with a real
database requires changes to `src/services/user.service.ts` only.

## Middleware pipeline

Middleware is registered in `src/app.ts` in the following order:

1. `observability` — starts a monotonic timer before any other handler runs
2. `express.json()` — parses JSON request bodies
3. `express.static()` — serves the API tester page
4. `/api` router — applies `requireAPIKey` to the protected routes
5. `notFound` — produces a `404` for unmatched routes
6. `errorHandler` — converts every error into a JSON response

### Log format

```
[2026-08-04T17:57:02.855Z] POST /api/users -> 201 (11.018 ms)
```

Timing uses `process.hrtime.bigint()` and is emitted on the response `finish` event, so the measured
duration covers the entire request pipeline rather than the route handler alone.

## Screenshots

**API tester page — listing users**

![API tester page](docs/screenshots/01-api-tester.png)

**Creating a user (`POST /api/users` → 201 Created)**

![Creating a user](docs/screenshots/02-create-user.png)

**Request without an API key (`401 Unauthorized`)**

![Unauthorized request](docs/screenshots/03-unauthorized-401.png)

**Deleting a user (`DELETE /api/users/:id` → 204 No Content)**

![Deleting a user](docs/screenshots/04-delete-user.png)

**Public health endpoint (`GET /api/health`)**

![Health check](docs/screenshots/05-health-check.png)

**Observability middleware output for the session above**

![Observability log](docs/screenshots/06-observability-log.png)

## Notes

- The user store is in memory, so data resets when the server restarts.
- API keys are compared using `crypto.timingSafeEqual` to avoid timing side channels.
- The server handles `SIGINT` and `SIGTERM` for a graceful shutdown.
