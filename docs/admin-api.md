# Admin API

This section documents all administrative API endpoints. These endpoints require admin permissions.

## Authentication

All admin endpoints require:
1. Valid authentication
2. Admin permissions (`user: ["create"]` permission)

## List Users

**Endpoint:** `GET /api/admin/users`

Retrieves a paginated list of all users.

### Request
```http
GET /api/admin/users?page=1&limit=10&search=john&field=email
Authorization: Bearer <token>
```

### Query Parameters
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10)
- `search` (string, optional): Search term
- `field` (string, optional): Search field - "email" or "name" (default: "email")

### Success Response (200)
```json
{
  "users": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "image": "https://example.com/avatar.jpg",
      "emailVerified": true,
      "banned": false,
      "banReason": null,
      "banExpires": null,
      "createdAt": "2024-01-04T10:00:00.000Z"
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 10
}
```

### Error Responses
- `401`: Unauthorized
- `403`: Forbidden (not admin)
- `500`: Internal server error

## Ban User

**Endpoint:** `POST /api/admin/users`

Bans a user from the system.

### Request
```http
POST /api/admin/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439011",
  "banReason": "Violation of terms",
  "banExpiresIn": 168
}
```

### Parameters
- `userId` (string, required): User ID to ban
- `banReason` (string, required): Reason for the ban
- `banExpiresIn` (number, required): Ban duration in hours

### Success Response (200)
```json
{
  "message": "User banned successfully"
}
```

### Error Responses
- `400`: Invalid request data
- `401`: Unauthorized
- `403`: Forbidden (not admin)
- `404`: User not found
- `500`: Internal server error

## Unban User

**Endpoint:** `DELETE /api/admin/users`

Removes a ban from a user.

### Request
```http
DELETE /api/admin/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439011"
}
```

### Parameters
- `userId` (string, required): User ID to unban

### Success Response (200)
```json
{
  "message": "User unbanned successfully"
}
```

### Error Responses
- `401`: Unauthorized
- `403`: Forbidden (not admin)
- `404`: User not found
- `500`: Internal server error

## List Teams

**Endpoint:** `GET /api/admin/teams`

Retrieves a list of all teams.

### Request
```http
GET /api/admin/teams
Authorization: Bearer <token>
```

### Success Response (200)
```json
{
  "teams": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Team Awesome",
      "joinCode": "ABC12345",
      "members": ["507f1f77bcf86cd799439012"],
      "teamleadId": "507f1f77bcf86cd799439012",
      "points": 150,
      "isVerified": true,
      "createdAt": "2024-01-04T10:00:00.000Z"
    }
  ]
}
```

### Error Responses
- `401`: Unauthorized
- `403`: Forbidden (not admin)
- `500`: Internal server error

## Verify Team

**Endpoint:** `POST /api/admin/teams/verify`

Verifies or unverifies a team.

### Request
```http
POST /api/admin/teams/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "teamId": "507f1f77bcf86cd799439011",
  "isVerified": true
}
```

### Parameters
- `teamId` (string, required): Team ID to verify/unverify
- `isVerified` (boolean, required): Verification status

### Success Response (200)
```json
{
  "message": "Team verification updated successfully"
}
```

### Error Responses
- `400`: Invalid request data
- `401`: Unauthorized
- `403`: Forbidden (not admin)
- `404`: Team not found
- `500`: Internal server error