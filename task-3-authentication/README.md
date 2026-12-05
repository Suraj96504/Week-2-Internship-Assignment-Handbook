# Task 3: Authentication System

A standalone registration and login demo using Node.js and SQLite.

## Assignment requirements

Build an authentication system with registration using username, email and password; securely hash passwords; verify login credentials; manage sessions; protect access to the dashboard; and invalidate the session on logout. Validate inputs and display useful errors for invalid credentials and duplicate accounts.

The assignment asks for source code with a separate authentication module, documentation of the authentication endpoints, a demo video covering registration, login, protected access and logout, and setup and security notes.

## Project files

- `server.js` starts the HTTP server, serves the frontend and connects the database.
- `auth.js` handles registration, login, sessions, protected access and logout.
- `schema.sql` defines the users and sessions tables.
- `public/` contains the frontend.
- `postman_collection.json` contains example API requests.

## Run

Install Node.js 24 or newer. Open a terminal in this folder and run:

```powershell
npm start
```

Open http://localhost:3000. Register an account, sign in to see the protected dashboard, and sign out. Keep the terminal open while using the app; press Ctrl+C to stop it. No package installation is needed. SQLite creates `data/company.db` automatically. To use another port, set `PORT` before starting the server.

## Authentication endpoints

The base URL is `http://localhost:3000`. Send request bodies as JSON with `Content-Type: application/json`. Responses are JSON. Import `postman_collection.json` into Postman to try the requests; its cookie jar retains the session after login.

### POST /api/register

Create an account:

```json
{"username":"alex","email":"alex@example.com","password":"password123"}
```

The username must contain 3?30 letters, numbers or underscores. The password must contain 8?128 characters and the email must be valid. Success returns `201` with `{"message":"Account created. Please sign in."}`. Invalid input returns `400`; an existing email or username returns `409`.

### POST /api/login

Send the email and password:

```json
{"email":"alex@example.com","password":"password123"}
```

Success returns `200` with the username and sets a session cookie. Invalid credentials return `401` with an error message.

### GET /api/me

Send the session cookie returned by login. A valid session returns `200` with the user's ID, username and email. A missing, expired or invalid session returns `401`. This endpoint protects access to the dashboard data.

### POST /api/logout

Send the session cookie to delete the server-side session and clear the cookie. The response is `200` with `{"message":"Signed out."}`. The old session can no longer access `/api/me`.

Malformed JSON returns `400`; unexpected server errors return `500`. Cross-origin writes with a mismatched Origin header return `403`.

## Security

Passwords are hashed with scrypt and a random salt. A random session token is stored in an HttpOnly, SameSite=Strict cookie, while only its SHA-256 hash is saved in the database. Sessions expire after 24 hours and logout removes the server-side session. Writes reject mismatched Origin headers, queries are parameterized, and inputs are validated. Set `SECURE_COOKIE=true` behind HTTPS.

This is a demo: production use requires HTTPS, rate limiting, account recovery and further security review.
