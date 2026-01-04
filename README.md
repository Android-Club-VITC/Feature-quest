# Club Management System

A comprehensive team management and competition platform built with Next.js, TypeScript, and MongoDB.

## Features

- **User Authentication**: Secure authentication with Better Auth
- **Team Management**: Create, join, and manage teams
- **Admin Panel**: Administrative controls for user and team management
- **Leaderboard**: Competitive ranking system for verified teams
- **Real-time Updates**: Modern React Query integration

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS, Radix UI components
- **Backend**: Next.js API routes
- **Database**: MongoDB with Mongoose
- **Authentication**: Better Auth
- **State Management**: React Query (TanStack Query)
- **Email**: Nodemailer

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd club-management-system
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Configure the following variables in `.env`:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/club-management

# Better Auth
BETTER_AUTH_SECRET=your-secret-key
BETTER_AUTH_URL=http://localhost:3000

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── (admin)/           # Admin routes
│   ├── (auth)/            # Authentication routes
│   ├── (private)/         # Protected user routes
│   ├── (public)/          # Public routes
│   └── api/               # API routes
├── components/            # Reusable components
│   ├── ui/               # UI components (shadcn/ui)
│   ├── admin/            # Admin-specific components
│   └── team/             # Team-related components
├── lib/                  # Utility libraries
├── models/               # Database models
├── services/            # API service functions
└── types/               # TypeScript type definitions
```

## API Documentation

Comprehensive API documentation is available in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

### Key Endpoints

- **Teams**: `/api/teams/*` - Team creation, joining, leaving
- **Admin**: `/api/admin/*` - Administrative functions
- **Leaderboard**: `/api/leaderboard` - Team rankings
- **Auth**: `/api/auth/*` - Authentication (Better Auth)

## Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
```

## Environment Variables

See `.env.example` for all required environment variables.

### Required Variables

- `MONGODB_URI`: MongoDB connection string
- `BETTER_AUTH_SECRET`: Secret key for Better Auth
- `BETTER_AUTH_URL`: Base URL for the application
- `GOOGLE_CLIENT_ID`:
- `GOOGLE_CLIENT_SECRET`:
### Optional Variables

- `SMTP_*`: Email configuration for notifications

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  image: String,
  emailVerified: Boolean,
  banned: Boolean,
  banReason: String,
  banExpires: Date,
  teamId: ObjectId, // Reference to team
  createdAt: Date
}
```

### Teams Collection
```javascript
{
  _id: ObjectId,
  name: String,
  joinCode: String,
  members: [ObjectId], // User references
  teamleadId: ObjectId, // User reference
  pointsEarned: Number,
  currentPoints: Number,
  isVerified: Boolean,
  createdAt: Date
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or support, please contact the development team.

---

*Built with ❤️ using Next.js and TypeScript*