# Features API

This section documents the features API endpoints for managing game features that teams can purchase.

## Get All Features

**Endpoint:** `GET /api/features`

Retrieves all features with their current status and owning team information.

### Request
```http
GET /api/features
```

### Success Response (200)
```json
{
  "features": [
    {
      "id": "507f1f77bcf86cd799439011",
      "feature": "Advanced Analytics",
      "type": "normal",
      "owningTeam": "Team Alpha",
      "initialPrice": 100,
      "biddedPrice": null,
      "status": "purchased",
      "createdAt": "2024-01-04T10:00:00.000Z",
      "updatedAt": "2024-01-04T10:30:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439012",
      "feature": "Premium Support",
      "type": "normal",
      "owningTeam": null,
      "initialPrice": 200,
      "biddedPrice": null,
      "status": "available",
      "createdAt": "2024-01-04T11:00:00.000Z",
      "updatedAt": "2024-01-04T11:00:00.000Z"
    }
  ]
}
```

### Error Responses
- `500`: Internal server error

## Purchase Feature

**Endpoint:** `POST /api/features`

Allows an authenticated user to purchase an available feature using their team's points.

### Request
```http
POST /api/features
Authorization: Bearer <token>
Content-Type: application/json

{
  "featureId": "507f1f77bcf86cd799439011"
}
```

### Parameters
- `featureId` (string, required): The ID of the feature to purchase

### Requirements
- User must be authenticated
- User must be a member or leader of a team
- Feature must be of type "normal" and status "available"
- Team must have sufficient points to cover the feature's initial price

### Success Response (200)
```json
{
  "success": true
}
```

### Error Responses
- `400`: Feature ID required, feature not available for purchase, user not in a team, or insufficient points
- `401`: Unauthorized (user not authenticated)
- `404`: Feature not found
- `500`: Internal server error

## Get Team Features

**Endpoint:** `GET /api/features/my-team`

Retrieves features owned by the authenticated user's team.

### Request
```http
GET /api/features/my-team
Authorization: Bearer <token>
```

### Requirements
- User must be authenticated
- User must be a member or leader of a team

### Success Response (200)
```json
{
  "features": [
    {
      "id": "507f1f77bcf86cd799439011",
      "feature": "Advanced Analytics",
      "type": "advanced",
      "initialPrice": 500,
      "biddedPrice": 600,
      "status": "owned",
      "createdAt": "2024-01-04T10:00:00.000Z",
      "updatedAt": "2024-01-04T10:30:00.000Z"
    }
  ]
}
```

### Error Responses
- `400`: User not in a team
- `401`: Unauthorized (user not authenticated)
- `500`: Internal server error

## Admin Features API

The following endpoints are for admin users to manage features. These require admin authentication.

### Get All Features (Admin)

**Endpoint:** `GET /api/admin/features`

Retrieves all features with detailed information for admin management.

### Request
```http
GET /api/admin/features
Authorization: Bearer <admin_token>
```

### Success Response (200)
```json
{
  "features": [
    {
      "id": "507f1f77bcf86cd799439011",
      "feature": "Advanced Analytics",
      "type": "advanced",
      "owningTeam": "Team Alpha",
      "initialPrice": 500,
      "biddedPrice": 600,
      "status": "owned",
      "createdAt": "2024-01-04T10:00:00.000Z",
      "updatedAt": "2024-01-04T10:30:00.000Z"
    }
  ]
}
```

### Error Responses
- `500`: Internal server error

### Create Feature

**Endpoint:** `POST /api/admin/features`

Creates a new feature.

### Request
```http
POST /api/admin/features
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "feature": "New Feature Name",
  "type": "advanced",
  "initialPrice": 1000,
  "status": "not_released"
}
```

### Parameters
- `feature` (string, required): Name of the feature
- `type` (string, required): "advanced" or "normal"
- `initialPrice` (number, required): Price in points
- `status` (string, optional): Initial status (defaults based on type)

### Requirements
- Feature name must be unique
- Type must be "advanced" or "normal"
- Price must be positive

### Success Response (200)
```json
{
  "success": true,
  "feature": {
    "id": "507f1f77bcf86cd799439011",
    "feature": "New Feature Name",
    "type": "advanced",
    "initialPrice": 1000,
    "status": "not_released",
    "createdAt": "2024-01-04T12:00:00.000Z",
    "updatedAt": "2024-01-04T12:00:00.000Z"
  }
}
```

### Error Responses
- `400`: Missing required fields, invalid type/status, or duplicate feature name
- `500`: Internal server error

### Update Feature

**Endpoint:** `PUT /api/admin/features`

Updates a feature's status or assigns it to a team.

### Request
```http
PUT /api/admin/features
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "id": "507f1f77bcf86cd799439011",
  "status": "bidding"
}
```

Or for assignment:
```json
{
  "id": "507f1f77bcf86cd799439011",
  "owningTeam": "team_id",
  "bidPoints": 1000
}
```

### Parameters
- `id` (string, required): Feature ID
- `status` (string, optional): New status ("bidding", "owned", "not_released")
- `owningTeam` (string, optional): Team ID for assignment
- `bidPoints` (number, optional): Points to deduct for assignment

### Requirements
- For status updates: Only "bidding", "owned", "not_released" allowed
- For assignment: Feature must be advanced, team must exist and have sufficient points

### Success Response (200)
```json
{
  "success": true
}
```

### Error Responses
- `400`: Invalid status, insufficient points, team not found, or feature not assignable
- `404`: Feature not found
- `500`: Internal server error

### Delete Feature

**Endpoint:** `DELETE /api/admin/features`

Deletes a feature permanently.

### Request
```http
DELETE /api/admin/features
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "id": "507f1f77bcf86cd799439011"
}
```

### Parameters
- `id` (string, required): Feature ID

### Success Response (200)
```json
{
  "success": true
}
```

### Error Responses
- `400`: Feature ID required
- `404`: Feature not found
- `500`: Internal server error

## Feature Types and Statuses

### Types
- **Advanced**: Can be bid on by teams or assigned directly by admin
- **Normal**: Can only be purchased directly by teams at initial price

### Statuses
- **not_released**: Feature created but not available
- **bidding**: Advanced feature open for bidding
- **available**: Normal feature ready for purchase
- **owned**: Advanced feature assigned to a team
- **purchased**: Normal feature bought by a team


