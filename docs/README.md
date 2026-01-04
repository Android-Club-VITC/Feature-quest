# API Documentation Index

Welcome to the Club Management System API documentation.

## Table of Contents

### Core APIs
- **[Teams API](teams-api.md)** - Team creation, joining, leaving, and management
- **[Leaderboard API](leaderboard-api.md)** - Team rankings and competition data
- **[Authentication API](auth-api.md)** - User authentication and session management

### Admin APIs
- **[Admin API](admin-api.md)** - Administrative functions for user and team management

### Quick Reference
- **[Complete API Reference](../API_DOCUMENTATION.md)** - All endpoints in one document

## Getting Started

1. **Authentication**: Most endpoints require authentication via Better Auth
2. **Base URL**: All endpoints are relative to your application base URL
3. **Content-Type**: Use `application/json` for POST/PUT requests
4. **Error Handling**: Check HTTP status codes and error messages

## Example Request

```bash
curl -X POST http://localhost:3000/api/teams/create \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "My Awesome Team"}'
```

## Support

For questions or issues with the API, please refer to the specific endpoint documentation or contact the development team.

---

*Last updated: January 4, 2026*