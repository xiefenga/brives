# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 application with a Hono.js backend API that implements an AI chat interface. The project uses:

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- Hono.js for API routes
- Drizzle ORM with PostgreSQL
- Better Auth for authentication
- AI SDK with OpenAI integration
- TanStack Query for data fetching
- React 19

## Architecture

### Frontend
- Next.js 16 with App Router
- Component library using Radix UI primitives
- Tailwind CSS v4 for styling
- React Server Components and Client Components
- TanStack Query for data fetching and caching
- AI SDK React hooks for chat functionality

### Backend
- Hono.js framework for API routes
- PostgreSQL database with Drizzle ORM
- Better Auth for authentication (email/password and GitHub OAuth)
- RESTful API design under `/api` basePath
- Environment-based configuration with Zod validation

### Key Directories
- `app/` - Next.js pages and layouts
- `components/` - React UI components
- `server/` - Backend API and database logic
- `lib/` - Shared utilities and configurations
- `public/` - Static assets

## Development Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Run linting
pnpm lint

# Run type checking
pnpm typecheck

# Run both linting and type checking
pnpm check

# Format code with Prettier
pnpm format:write

# Check code formatting
pnpm format:check

# Database migrations
pnpm db:generate  # Generate migrations
pnpm db:migrate   # Apply migrations
pnpm db:push      # Push schema changes
pnpm db:studio    # Open Drizzle Studio
```

## Testing

Currently, there are no specific test commands defined in package.json. To add tests, you would typically:

1. Add test files in `__tests__` directories or with `.test.tsx?` extensions
2. Install testing libraries like Jest, Vitest, or React Testing Library
3. Add test scripts to package.json

## Database Schema

The database uses Drizzle ORM with PostgreSQL and includes tables for:
- Users (`user`)
- Sessions (`session`)
- Accounts (`account`)
- Verifications (`verification`)

Relationships are defined using Drizzle's relations API.

## Authentication

Authentication is handled by Better Auth with:
- Email/password authentication
- GitHub OAuth integration
- Session management
- Drizzle adapter for database storage

## API Structure

API routes are implemented with Hono.js under `/server/api`:
- Base path: `/api`
- Chat endpoint: `/api/chat` (POST)
- Auth endpoints: `/api/auth/*`

The API is exposed through Next.js API routes in `app/api/[[...route]]/route.ts`.

## Environment Variables

Required environment variables are defined in `env.ts` using Zod validation:
- `DATABASE_URL` - PostgreSQL connection string
- `BETTER_AUTH_SECRET` - Auth secret key
- `BETTER_AUTH_GITHUB_CLIENT_ID` - GitHub OAuth client ID
- `BETTER_AUTH_GITHUB_CLIENT_SECRET` - GitHub OAuth client secret
- `AI_GATEWAY_API_BASE_URL` - AI gateway base URL
- `AI_GATEWAY_API_KEY` - AI gateway API key