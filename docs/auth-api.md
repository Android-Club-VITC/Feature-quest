# Authentication API

The authentication system is powered by [Better Auth](https://www.better-auth.com/), which provides comprehensive authentication features.

## Overview

The authentication API handles:
- User registration and login
- Password reset
- Session management
- OAuth providers
- Email verification

## Base Endpoint

**Endpoint:** `/api/auth/[...all]`

This is a catch-all route that handles all authentication-related requests.

## Key Features

### Email & Password Authentication
- User registration with email verification
- Secure password hashing
- Login/logout functionality
- Password reset via email

### OAuth Providers
Supports various OAuth providers including:
- Google
- GitHub
- Discord
- And many more

### Session Management
- Secure HTTP-only cookies
- Automatic session refresh
- Session invalidation

## Common Endpoints

### Sign Up
```http
POST /api/auth/sign-up
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "User Name"
}
```

### Sign In
```http
POST /api/auth/sign-in
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

### Sign Out
```http
POST /api/auth/sign-out
```

### Get Session
```http
GET /api/auth/session
```

### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

## Configuration

Authentication is configured in `src/lib/auth.ts` with the following features:
- Email verification required
- Password reset enabled
- Session management
- Admin permissions

## Security Features

- **Password Hashing**: Secure bcrypt hashing
- **Session Security**: HTTP-only cookies, secure flags
- **Rate Limiting**: Built-in protection against brute force
- **CSRF Protection**: Automatic CSRF token handling
- **SQL Injection Protection**: Parameterized queries

## Error Handling

Authentication errors return appropriate HTTP status codes:
- `400`: Bad Request (invalid data)
- `401`: Unauthorized (invalid credentials)
- `403`: Forbidden (insufficient permissions)
- `429`: Too Many Requests (rate limited)

## Client Usage

The frontend uses the Better Auth client for authentication:

```typescript
import { authClient } from "@/src/lib/auth-client";

// Sign in
const { data, error } = await authClient.signIn.email({
  email: "user@example.com",
  password: "password"
});

// Get session
const { data: session } = await authClient.getSession();

// Sign out
await authClient.signOut();
```

## Admin Permissions

Certain features require admin permissions. The system checks for `user: ["create"]` permissions for admin access.

For detailed Better Auth documentation, visit: https://www.better-auth.com/