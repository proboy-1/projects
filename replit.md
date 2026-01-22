# Replit.md

## Overview

This is a digital marketplace application where users can browse and purchase projects and tools using an in-app coin system. The platform features Discord OAuth authentication, a Discord bot for coin purchases, and an admin dashboard for managing products and users. Users authenticate via Discord, earn or buy coins, and use them to purchase digital products listed in the marketplace.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth transitions
- **Build Tool**: Vite with custom plugins for Replit integration

The frontend follows a component-based architecture with:
- Page components in `client/src/pages/`
- Reusable UI components in `client/src/components/ui/` (shadcn/ui primitives)
- Custom feature components in `client/src/components/`
- Custom hooks in `client/src/hooks/`

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: REST API with typed routes defined in `shared/routes.ts`
- **Authentication**: Passport.js with Discord OAuth strategy
- **Session Management**: Express sessions

The server structure:
- `server/index.ts`: Express app setup and middleware
- `server/routes.ts`: API route registration
- `server/storage.ts`: Data access layer abstraction
- `server/bot.ts`: Discord bot integration
- `server/vite.ts`: Development server with Vite HMR

### Data Storage Solutions
The application uses a dual-database architecture:

1. **PostgreSQL** (via Drizzle ORM):
   - Schema defined in `shared/schema.ts`
   - Tables: users, projects, purchases
   - Used for schema definition and migrations
   - Connection configured via `DATABASE_URL` environment variable

2. **MongoDB** (via Mongoose):
   - Models defined in `server/mongo.ts`
   - Mirrors the PostgreSQL schema (User, Project, Purchase)
   - Currently the active storage backend (see `MongoStorage` class)
   - Connection configured via `MONGODB_URI` environment variable

This dual setup allows flexibility - the storage interface (`IStorage`) abstracts the database implementation.

### Authentication Flow
1. User clicks Discord login
2. Redirected to Discord OAuth
3. On callback, user is created/retrieved from database
4. Session established with Passport.js
5. Admin status determined by Discord ID matching a configured admin ID

### Discord Bot Integration
- Built with discord.js v14
- Registers slash commands (e.g., `/buy` for coin purchases)
- Listens for payment confirmation from a configured bot
- Handles coin crediting to user accounts

## External Dependencies

### Third-Party Services
- **Discord OAuth**: User authentication via Discord accounts
- **Discord Bot API**: In-app purchases and user interactions via Discord bot

### Database Requirements
- **PostgreSQL**: Required, connection string via `DATABASE_URL`
- **MongoDB**: Required, connection string via `MONGODB_URI`

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `MONGODB_URI`: MongoDB connection string
- `DISCORD_TOKEN`: Discord bot token
- `DISCORD_CLIENT_ID`: Discord OAuth application client ID
- `DISCORD_CLIENT_SECRET`: Discord OAuth application client secret
- `SESSION_SECRET`: Express session secret
- `CONFIRMATION_BOT_ID`: Discord bot ID for payment confirmations (optional, defaults to ProBot)
- `ADMIN_USER_ID`: Discord user ID for admin access

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: PostgreSQL ORM and migrations
- `mongoose`: MongoDB ODM
- `discord.js`: Discord bot framework
- `passport` / `passport-discord`: Authentication
- `@tanstack/react-query`: Data fetching and caching
- `framer-motion`: Animations
- `lucide-react`: Icon library
- Full shadcn/ui component set via Radix UI primitives