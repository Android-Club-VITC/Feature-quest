# Leaderboard API

## Get Leaderboard

**Endpoint:** `GET /api/leaderboard`

Retrieves the ranked list of all verified teams ordered by points.

### Request
```http
GET /api/leaderboard
```

### Success Response (200)
```json
[
  {
    "rank": 1,
    "id": "507f1f77bcf86cd799439011",
    "name": "Team Awesome",
    "points": 250
  },
  {
    "rank": 2,
    "id": "507f1f77bcf86cd799439012",
    "name": "Code Warriors",
    "points": 200
  }
]
```

### Error Response (200 - graceful degradation)
```json
[]
```

### Notes
- Only verified teams appear on the leaderboard
- Teams are ranked by points in descending order
- No authentication required
- Returns empty array on error to prevent breaking the UI