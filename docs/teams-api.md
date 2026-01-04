# Teams API

This section documents all team-related API endpoints.

## Create Team

**Endpoint:** `POST /api/teams/create`

Creates a new team and assigns the authenticated user as the team leader.

### Request
```http
POST /api/teams/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Team Awesome"
}
```

### Parameters
- `name` (string, required): Team name (3-50 characters)

### Success Response (201)
```json
{
  "team": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Team Awesome",
    "joinCode": "ABC12345",
    "members": [],
    "teamleadId": "507f1f77bcf86cd799439012",
    "teamleadName": "John Doe",
    "points": 0,
    "isVerified": false,
    "createdAt": "2024-01-04T10:00:00.000Z",
    "isTeamLead": true
  }
}
```

### Error Responses
- `400`: Invalid team name or user already in a team
- `401`: Unauthorized
- `500`: Internal server error

## Join Team

**Endpoint:** `POST /api/teams/join`

Joins an existing team using a join code.

### Request
```http
POST /api/teams/join
Authorization: Bearer <token>
Content-Type: application/json

{
  "joinCode": "ABC12345"
}
```

### Parameters
- `joinCode` (string, required): 8-character team join code

### Success Response (200)
```json
{
  "message": "Successfully joined team"
}
```

### Error Responses
- `400`: Invalid join code or team is full
- `401`: Unauthorized
- `404`: Team not found
- `409`: User already in a team
- `500`: Internal server error

## Leave Team

**Endpoint:** `POST /api/teams/leave`

Removes the authenticated user from their current team. Only available to regular team members.

### Request
```http
POST /api/teams/leave
Authorization: Bearer <token>
```

### Success Response (200)
```json
{
  "message": "Successfully left team"
}
```

### Error Responses
- `400`: Team leader cannot leave (must delete team)
- `401`: Unauthorized
- `403`: Cannot leave verified team
- `404`: User not in a team
- `500`: Internal server error

## Delete Team

**Endpoint:** `POST /api/teams/delete`

Deletes an entire team. Only available to team leaders.

### Request
```http
POST /api/teams/delete
Authorization: Bearer <token>
```

### Success Response (200)
```json
{
  "message": "Team deleted successfully"
}
```

### Error Responses
- `401`: Unauthorized
- `403`: Cannot delete verified team
- `404`: User is not a team leader
- `500`: Internal server error

## Get My Team

**Endpoint:** `GET /api/teams/my-team`

Retrieves information about the authenticated user's current team.

### Request
```http
GET /api/teams/my-team
Authorization: Bearer <token>
```

### Success Response (200)
```json
{
  "team": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Team Awesome",
    "joinCode": "ABC12345",
    "members": [
      {
        "id": "507f1f77bcf86cd799439012",
        "name": "John Doe",
        "email": "john@example.com"
      }
    ],
    "teamleadId": "507f1f77bcf86cd799439012",
    "teamleadName": "John Doe",
    "points": 150,
    "isVerified": true,
    "createdAt": "2024-01-04T10:00:00.000Z",
    "isTeamLead": true
  }
}
```

### Response when not in a team (200)
```json
{
  "team": null
}
```

### Error Responses
- `401`: Unauthorized
- `500`: Internal server error