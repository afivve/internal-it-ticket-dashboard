# Internal IT Ticket Dashboard

## Project Overview

Internal IT Ticket Dashboard is a full-stack web application for managing internal IT support requests within an organization. Employees submit tickets, Admins assign them to IT Staff, and IT Staff work the tickets through to resolution. Access to data and actions is scoped by role (Admin, IT Staff, Employee) at both the UI and server layers.

## Technologies Used

| Technology | Purpose |
|---|---|
| Next.js 16 (App Router) | Application framework, routing, and server rendering |
| React 19 | UI library |
| TypeScript | Static typing |
| NextAuth.js v4 (Credentials Provider) | Authentication with email/password and JWT sessions |
| Prisma ORM (`@prisma/client`, `@prisma/adapter-pg`) | Database access and schema management |
| PostgreSQL (`pg`) | Relational database |
| Zod | Runtime input validation for Server Actions |
| React Hook Form + `@hookform/resolvers` | Form state management and validation |
| Tailwind CSS 4 | Styling |
| shadcn/ui + Radix-based `@base-ui/react` primitives | Accessible UI components |
| `@tanstack/react-table` | Table utilities for ticket lists |
| bcryptjs | Password hashing |
| sonner | Toast notifications |
| lucide-react | Icons |
| date-fns | Date formatting |
| next-themes | Theme handling |

## Features Implemented

**Authentication**
- Credentials-based login (email/password) via NextAuth, with bcrypt password verification
- JWT session strategy
- Quick-login demo accounts for each role
- Route protection via `proxy.ts` (redirects unauthenticated users from `/dashboard` to `/login`, and authenticated users away from `/login`)

**Authorization**
- Three roles: `ADMIN`, `IT_STAFF`, `EMPLOYEE`
- Server-side permission checks for creating, viewing, editing, deleting, assigning, and changing the status of tickets
- Employees can only edit/delete their own tickets while `OPEN`
- IT Staff can only change the status of tickets assigned to them
- Only Admins can delete tickets or assign tickets to IT Staff
- IT Staff can assign/unassign tickets to themselves

**Dashboard**
- Role-specific stat cards and tabs (Admin sees global stats; IT Staff and Employees see scoped + role-specific stats)
- Ticket creation (Employees)

**Ticket Management**
- Create, view, update, and delete tickets
- Update ticket status and assignment
- Self-assign / self-unassign for IT Staff

**Search**
- Search tickets by title, category, or assignee name

**Filter**
- Filter tickets by status and priority

**Sorting**
- Sort tickets by created date, priority, or status, ascending or descending

**Responsive Design**
- Responsive layout using Tailwind breakpoints across dashboard, tables, and forms

## Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (see below)
cp .env.example .env

# 3. Generate the Prisma client
npx prisma generate

# 4. Run database migrations
npx prisma migrate dev

# 5. Seed the database with demo users and tickets
npm run db:seed

# 6. Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Secret used by NextAuth to sign JWTs (generate with `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Base URL of the application (e.g. `http://localhost:3000`) |

## Project Structure

```
app/
  api/auth/[...nextauth]/   # NextAuth route handler
  dashboard/                # Dashboard page and layout (protected)
  login/                    # Login page
components/
  dashboard/                # Dashboard cards, tabs, sign-out button
  ticket/                   # Ticket list, filters, sorting, dialogs, badges
  ui/                       # shadcn/ui primitives
lib/
  db/                       # Prisma client instance
  modules/
    auth/                   # NextAuth config, session helpers, permission checks
    ticket/                 # Ticket repository, service (Server Actions), validation
    user/                   # User repository, service
  utils/                    # Shared utilities
prisma/
  schema.prisma             # Database schema
  migrations/                # Prisma migrations
  seed.ts                   # Database seed script
types/                      # Shared TypeScript types/DTOs
proxy.ts                    # Route-protection middleware
```

## License

Not implemented.