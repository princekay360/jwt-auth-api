# JWT Auth API

A simple Node.js REST API that uses Express, bcrypt, and JSON Web Tokens for authentication.

## Features

- `POST /register` creates a user with a securely hashed password.
- `POST /login` authenticates a user and returns a JWT.
- `GET /profile` returns the authenticated user's profile when a valid bearer token is provided.
- User data is stored in a local JSON file at `data/users.json`.
- JWTs expire after 15 minutes by default.

## Tech Stack

- Node.js
- Express
- bcrypt
- jsonwebtoken
- JSON file data store

## Setup

```bash
npm install
copy .env.example .env
npm start
```

Update `.env` and set a strong `JWT_SECRET` before running in any real environment.

## API Usage

### Register

```bash
curl -X POST http://localhost:3000/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"dennis\",\"password\":\"Password123\"}"
```

### Login

```bash
curl -X POST http://localhost:3000/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"dennis\",\"password\":\"Password123\"}"
```

Copy the `token` from the response.

### Profile

```bash
curl http://localhost:3000/profile ^
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Example Successful Responses

### `POST /register`

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "generated-user-id",
    "username": "dennis",
    "createdAt": "2026-06-04T00:00:00.000Z"
  }
}
```

### `POST /login`

```json
{
  "message": "Login successful",
  "token": "jwt-token",
  "tokenType": "Bearer",
  "expiresIn": "15m"
}
```

### `GET /profile`

```json
{
  "message": "Profile retrieved successfully",
  "user": {
    "id": "generated-user-id",
    "username": "dennis",
    "createdAt": "2026-06-04T00:00:00.000Z"
  }
}
```

## Notes

This project is intentionally small for assessment purposes. For production, use a real database, stronger validation, HTTPS, refresh-token handling, rate limiting, and centralized logging.
