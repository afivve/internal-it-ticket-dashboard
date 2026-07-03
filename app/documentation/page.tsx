"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TicketIcon, Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type SectionId =
  | "overview"
  | "technologies"
  | "features"
  | "setup"
  | "architecture"
  | "folder-structure";

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "technologies", label: "Technologies" },
  { id: "features", label: "Features" },
  { id: "setup", label: "Setup" },
  { id: "architecture", label: "Architecture" },
  { id: "folder-structure", label: "Folder Structure" },
];

const TECHNOLOGIES: { name: string; reason: string }[] = [
  {
    name: "Next.js 16 (App Router)",
    reason:
      "Provides file-based routing, server components, and Server Actions used throughout the app, including the dashboard and ticket forms.",
  },
  {
    name: "React 19",
    reason: "Underlying UI library for all client and server components.",
  },
  {
    name: "TypeScript",
    reason: "Static typing across services, repositories, and components.",
  },
  {
    name: "NextAuth.js v4 (Credentials Provider)",
    reason:
      "Handles authentication with email/password, issues JWT sessions, and exposes the session used for authorization checks.",
  },
  {
    name: "Prisma ORM (@prisma/client, @prisma/adapter-pg)",
    reason:
      "Type-safe database access layer for the User and Ticket models, and migration management.",
  },
  {
    name: "PostgreSQL (pg)",
    reason: "Relational database storing users and tickets.",
  },
  {
    name: "Zod",
    reason:
      "Validates input to ticket Server Actions (create, update, status update) before it reaches the repository layer.",
  },
  {
    name: "React Hook Form + @hookform/resolvers",
    reason: "Manages ticket form state and wires Zod validation into forms.",
  },
  {
    name: "Tailwind CSS 4",
    reason: "Utility-first styling for every page and component.",
  },
  {
    name: "shadcn/ui + @base-ui/react",
    reason:
      "Accessible, unstyled UI primitives (dialog, select, sheet, avatar, etc.) styled with Tailwind.",
  },
  {
    name: "@tanstack/react-table",
    reason: "Table utilities used by the ticket list.",
  },
  {
    name: "bcryptjs",
    reason: "Hashes and verifies user passwords during authentication.",
  },
  {
    name: "sonner",
    reason: "Toast notifications for ticket actions.",
  },
  {
    name: "lucide-react",
    reason: "Icon set used across the UI.",
  },
  {
    name: "date-fns",
    reason: "Date formatting for ticket timestamps.",
  },
  {
    name: "next-themes",
    reason: "Theme handling infrastructure.",
  },
];

const FEATURE_GROUPS: {
  category: string;
  items: string[];
}[] = [
  {
    category: "Authentication",
    items: [
      "Email/password sign-in via NextAuth Credentials Provider",
      "Passwords verified with bcrypt",
      "JWT-based sessions",
      "Quick-login demo accounts for each role",
      "Route protection in proxy.ts (redirects unauthenticated users away from /dashboard, and authenticated users away from /login)",
    ],
  },
  {
    category: "Dashboard",
    items: [
      "Role-specific stat cards (global stats for Admin; scoped stats for IT Staff and Employees)",
      "Role-specific tabs for IT Staff and Employees (My Tickets / All Tickets)",
      "Ticket creation entry point for Employees",
    ],
  },
  {
    category: "Ticket Management",
    items: [
      "Create tickets (Employees)",
      "View ticket details",
      "Edit ticket (owner, while status is OPEN)",
      "Delete ticket (Admin, or owner while status is OPEN)",
      "Update ticket status",
      "Assign a ticket (Admin)",
    ],
  },
  {
    category: "Authorization",
    items: [
      "Role-based access control for ADMIN, IT_STAFF, and EMPLOYEE",
      "Server-side permission checks for every ticket mutation (create, view, edit, delete, assign, change status)",
      "Employees restricted to viewing/editing their own tickets",
      "IT Staff restricted to changing status only on tickets assigned to them",
    ],
  },
  {
    category: "Search",
    items: ["Search tickets by title, category, or assignee name"],
  },
  {
    category: "Filter",
    items: ["Filter tickets by status", "Filter tickets by priority"],
  },
  {
    category: "Sorting",
    items: [
      "Sort tickets by created date, priority, or status",
      "Toggle ascending / descending order",
    ],
  },
  {
    category: "Responsive Design",
    items: [
      "Responsive dashboard layout, tables, and dialogs using Tailwind breakpoints",
    ],
  },
];

const FOLDER_STRUCTURE = `app/
  api/auth/[...nextauth]/   # NextAuth route handler
  dashboard/                # Dashboard page and layout (protected)
  login/                    # Login page
  documentation/            # This documentation page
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
types/                      # Shared TypeScript types / DTOs
proxy.ts                    # Route-protection middleware`;

const SETUP_STEPS: { title: string; command: string }[] = [
  { title: "Install dependencies", command: "npm install" },
  {
    title: "Configure environment variables",
    command: "cp .env.example .env",
  },
  { title: "Generate the Prisma client", command: "npx prisma generate" },
  { title: "Run database migrations", command: "npx prisma migrate dev" },
  { title: "Seed the database", command: "npm run db:seed" },
  { title: "Run the development server", command: "npm run dev" },
];

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-md border border-gray-200 bg-gray-900 px-4 py-3 text-[13px] leading-relaxed text-gray-100">
      <code>{children}</code>
    </pre>
  );
}

function ArchitectureDiagram() {
  const layers: { label: string; sub?: string }[] = [
    { label: "Browser", sub: "React Client Components" },
    { label: "Next.js App Router", sub: "Pages · Server Components" },
    { label: "Server Actions", sub: "ticket.service.ts · user.service.ts" },
    {
      label: "Repository Layer",
      sub: "ticket.repository.ts · user.repository.ts",
    },
    { label: "Prisma ORM", sub: "@prisma/client + @prisma/adapter-pg" },
    { label: "PostgreSQL", sub: "users · tickets" },
  ];

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 sm:p-6">
      <div className="flex flex-col items-stretch gap-2">
        {layers.map((layer, i) => (
          <div key={layer.label}>
            <div className="rounded-md border border-gray-200 bg-white px-4 py-3 text-center shadow-sm">
              <p className="text-sm font-semibold text-gray-900">
                {layer.label}
              </p>
              {layer.sub && (
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {layer.sub}
                </p>
              )}
            </div>
            {i < layers.length - 1 && (
              <div className="flex justify-center py-1">
                <ArrowRight className="h-4 w-4 rotate-90 text-gray-300" />
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-muted-foreground mt-4 text-xs">
        Authentication (NextAuth) sits alongside the App Router layer and the
        User repository: it verifies credentials against the database and issues
        the session that the Server Actions and{" "}
        <code className="rounded bg-gray-100 px-1 py-0.5">
          lib/modules/auth/auth.helpers.ts
        </code>{" "}
        use for role-based authorization checks on every ticket mutation.
      </p>
    </div>
  );
}

export default function DocumentationPage() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>(
    {},
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId);
          }
        });
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: SectionId) => {
    setMobileNavOpen(false);
    const el = sectionRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const NavList = (
    <nav className="space-y-0.5">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => handleNavClick(item.id)}
          className={cn(
            "block w-full rounded-md px-3 py-2 text-left text-sm transition-colors",
            activeSection === item.id
              ? "bg-primary/10 text-primary font-semibold"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
          )}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
              <TicketIcon className="text-primary-foreground h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="font-semibold text-gray-900">IT Ticket System</p>
              <p className="text-muted-foreground text-xs">Documentation</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 sm:block"
            >
              Back to Login Page
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label="Toggle navigation"
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-gray-200 bg-white px-4 py-3 lg:hidden">
            {NavList}
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-gray-200 px-4 py-8 lg:block">
          {NavList}
        </aside>

        <main className="min-w-0 flex-1 px-4 py-10 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl space-y-16">
            <section
              id="overview"
              ref={(el) => {
                sectionRefs.current.overview = el;
              }}
              className="scroll-mt-24"
            >
              <p className="text-primary text-xs font-semibold tracking-widest uppercase">
                Getting Started
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                Overview
              </h1>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-gray-700">
                <p>
                  Internal IT Ticket Dashboard is a full-stack web application
                  for managing internal IT support requests within an
                  organization.
                </p>
                <p>
                  <strong>Use case.</strong> Employees need a way to report IT
                  issues (hardware, software, access requests, and so on)
                  without going through informal channels, while the IT team
                  needs a shared queue to triage, assign, and resolve those
                  issues.
                </p>
                <p>
                  <strong>Main workflow.</strong> An Employee creates a ticket
                  describing the issue. An Admin can assign it to a specific IT
                  Staff member. IT Staff update the ticket status as work
                  progresses (Open → In Progress → Resolved → Closed). Employees
                  can track their own tickets, and Admins have full visibility
                  and control across the system.
                </p>
              </div>
            </section>

            <section
              id="technologies"
              ref={(el) => {
                sectionRefs.current.technologies = el;
              }}
              className="scroll-mt-24"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Technologies
              </h2>
              <p className="mt-2 text-[15px] text-gray-700">
                Only technologies present in{" "}
                <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                  package.json
                </code>{" "}
                are listed.
              </p>

              <div className="mt-6 space-y-3 sm:hidden">
                {TECHNOLOGIES.map((tech) => (
                  <div
                    key={tech.name}
                    className="rounded-lg border border-gray-200 p-4"
                  >
                    <p className="text-sm font-semibold text-gray-900">
                      {tech.name}
                    </p>
                    <p className="mt-1.5 text-sm text-gray-600">
                      {tech.reason}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 hidden overflow-x-auto rounded-lg border border-gray-200 sm:block">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-gray-900">
                        Technology
                      </th>
                      <th className="px-4 py-3 font-semibold text-gray-900">
                        Why it&apos;s used
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {TECHNOLOGIES.map((tech) => (
                      <tr key={tech.name}>
                        <td className="px-4 py-3 align-top font-medium whitespace-nowrap text-gray-900">
                          {tech.name}
                        </td>
                        <td className="px-4 py-3 align-top text-gray-600">
                          {tech.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section
              id="features"
              ref={(el) => {
                sectionRefs.current.features = el;
              }}
              className="scroll-mt-24"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Features
              </h2>
              <div className="mt-6 space-y-8">
                {FEATURE_GROUPS.map((group) => (
                  <div key={group.category}>
                    <h3 className="text-sm font-semibold tracking-wide text-gray-900 uppercase">
                      {group.category}
                    </h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] text-gray-700">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="setup"
              ref={(el) => {
                sectionRefs.current.setup = el;
              }}
              className="scroll-mt-24"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Setup
              </h2>
              <div className="mt-6 space-y-6">
                {SETUP_STEPS.map((step, i) => (
                  <div key={step.command}>
                    <p className="text-sm font-medium text-gray-900">
                      {i + 1}. {step.title}
                    </p>
                    <div className="mt-2">
                      <CodeBlock>{step.command}</CodeBlock>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-[15px] text-gray-700">
                Environment variables required in{" "}
                <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                  .env
                </code>
                :{" "}
                <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                  DATABASE_URL
                </code>
                ,{" "}
                <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                  AUTH_SECRET
                </code>
                , and{" "}
                <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                  NEXTAUTH_URL
                </code>{" "}
                (see{" "}
                <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                  .env.example
                </code>
                ).
              </p>
            </section>

            <section
              id="architecture"
              ref={(el) => {
                sectionRefs.current.architecture = el;
              }}
              className="scroll-mt-24"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Architecture
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-gray-700">
                <p>
                  The app uses the Next.js App Router with a feature-based
                  module structure under{" "}
                  <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                    lib/modules
                  </code>{" "}
                  (
                  <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                    auth
                  </code>
                  ,{" "}
                  <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                    ticket
                  </code>
                  ,{" "}
                  <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                    user
                  </code>
                  ). Each module separates concerns into a repository and a
                  service layer:
                </p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong>Repository pattern</strong> —{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      ticket.repository.ts
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      user.repository.ts
                    </code>{" "}
                    are the only files that talk to Prisma directly.
                  </li>
                  <li>
                    <strong>Service layer</strong> —{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      ticket.service.ts
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      user.service.ts
                    </code>{" "}
                    are marked{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      &quot;use server&quot;
                    </code>{" "}
                    and exposed to the UI as Next.js Server Actions. This is
                    where authentication and authorization checks run before a
                    repository call is made.
                  </li>
                  <li>
                    <strong>Prisma ORM + PostgreSQL</strong> — schema is defined
                    in{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      prisma/schema.prisma
                    </code>{" "}
                    with{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      User
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      Ticket
                    </code>{" "}
                    models, accessed via{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      @prisma/adapter-pg
                    </code>
                    .
                  </li>
                  <li>
                    <strong>Authentication</strong> — NextAuth Credentials
                    Provider checks email/password against the{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      User
                    </code>{" "}
                    table (bcrypt), and issues a JWT session.
                  </li>
                  <li>
                    <strong>Authorization</strong> — role-based permission
                    functions in{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      lib/modules/auth/auth.helpers.ts
                    </code>{" "}
                    (
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      canCreateTicket
                    </code>
                    ,{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      canEditTicket
                    </code>
                    ,{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      canDeleteTicket
                    </code>
                    ,{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      canAssignTicket
                    </code>
                    ,{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      canChangeStatus
                    </code>
                    ) are called from the service layer for every mutation.
                    Route-level protection is handled separately in{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      proxy.ts
                    </code>
                    , which redirects unauthenticated requests away from{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      /dashboard
                    </code>
                    .
                  </li>
                  <li>
                    <strong>Feature-based module structure</strong> — UI
                    components mirror the same boundaries, grouped under{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      components/dashboard
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-gray-100 px-1 py-0.5 text-sm">
                      components/ticket
                    </code>
                    .
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <ArchitectureDiagram />
              </div>
            </section>

            <section
              id="folder-structure"
              ref={(el) => {
                sectionRefs.current["folder-structure"] = el;
              }}
              className="scroll-mt-24 pb-36"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Folder Structure
              </h2>
              <div className="mt-6">
                <CodeBlock>{FOLDER_STRUCTURE}</CodeBlock>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
