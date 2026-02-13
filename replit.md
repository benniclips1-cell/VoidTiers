# MCTIERS - Minecraft Player Tier Rankings

## Overview

MCTIERS is a Minecraft PvP player ranking and tier list application. It displays player rankings across multiple game categories (Overall, LTMs, Vanilla, UHC, Pot, etc.) with a dark gaming-themed UI. Players are ranked into tiers (HT1, LT1, HT2, LT2, etc.) per category, and have an overall point score and global rank name (e.g., "Combat Grandmaster"). The app features a leaderboard home page with category filtering and a tier definitions page.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state/data fetching
- **Styling**: Tailwind CSS with a dark gaming aesthetic (dark blues, golds, silvers). Custom CSS variables defined in `client/src/index.css`
- **UI Components**: shadcn/ui (new-york style) with Radix UI primitives. All UI components live in `client/src/components/ui/`
- **Animations**: Framer Motion for smooth transitions and player card animations
- **Icons**: Lucide React
- **Fonts**: Inter (body) and Space Grotesk (headers), loaded via Google Fonts
- **Build Tool**: Vite with React plugin

### Backend
- **Framework**: Express 5 on Node.js with TypeScript
- **Runtime**: tsx for development, esbuild for production bundling
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Route Contract**: Shared API contract defined in `shared/routes.ts` using Zod schemas — both client and server reference the same route definitions for type safety
- **Dev Server**: Vite dev server middleware integrated into Express during development (`server/vite.ts`)
- **Production**: Static files served from `dist/public` after Vite build

### Data Layer
- **Database**: PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation integration
- **Schema**: Defined in `shared/schema.ts` — three tables:
  - `players` — username, skin URL, region, rank name/color, points
  - `categories` — game modes/categories with name, slug, icon, type
  - `rankings` — junction table linking players to categories with tier labels and colors
- **Relations**: Players have many rankings, categories have many rankings, rankings belong to one player and one category
- **Migrations**: Managed via `drizzle-kit push` (schema push approach, not migration files)
- **Seeding**: Storage layer has a `seedData()` method called on server startup

### Project Structure
```
client/           → Frontend React app
  src/
    components/   → App components (Navigation, CategoryBar, PlayerCard)
    components/ui/→ shadcn/ui components
    hooks/        → Custom hooks (use-players, use-categories, use-toast)
    lib/          → Utilities (queryClient, utils)
    pages/        → Page components (Home, Rankings, not-found)
server/           → Express backend
  index.ts        → Server entry point
  routes.ts       → API route handlers
  storage.ts      → Database storage layer (IStorage interface + DatabaseStorage)
  db.ts           → Database connection pool
  vite.ts         → Vite dev middleware setup
  static.ts       → Production static file serving
shared/           → Code shared between client and server
  schema.ts       → Drizzle database schema and types
  routes.ts       → API contract definitions with Zod
script/           → Build scripts
  build.ts        → Production build (Vite + esbuild)
```

### Key Design Decisions

1. **Shared API Contract** — Route paths and response schemas are defined once in `shared/routes.ts` and used by both client hooks and server handlers, reducing drift between frontend and backend.

2. **Storage Interface Pattern** — `server/storage.ts` defines an `IStorage` interface, with `DatabaseStorage` as the implementation. This allows swapping storage backends if needed.

3. **PlayerWithRankings Enrichment** — The storage layer joins players with their rankings and category data, returning enriched objects so the frontend gets everything it needs in a single API call.

4. **Category-based Filtering** — The home page supports filtering players by category via a horizontal category bar. When "overall" is selected, players are shown in a ranked list; for specific categories, players are grouped into tier columns.

## External Dependencies

- **PostgreSQL** — Primary database. Connection via `DATABASE_URL` environment variable. Uses `pg` (node-postgres) driver with connection pooling.
- **connect-pg-simple** — Session store backed by PostgreSQL (listed in dependencies, available for future session support).
- **Google Fonts** — Inter and Space Grotesk font families loaded via CDN.
- **Replit Plugins** — `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, and `@replit/vite-plugin-dev-banner` for Replit development environment integration.