import { TicketDialog } from "@/components/ticket/ticket-dialog";
import { DashboardCards } from "@/components/dashboard/dashboard-cards";
import { TicketTabs } from "@/components/dashboard/ticket-tabs";
import { TicketListWithFilters } from "@/components/ticket/ticket-list-with-filters";
import { requireAuth } from "@/lib/modules/auth";
import { TicketPriority, TicketStatus } from "@/generated/prisma/enums";
import { SearchParams } from "@/lib/utils/search-params";
import {
  getTickets,
  getAllTickets,
  getDashboardStats,
  getGlobalDashboardStats,
  getRoleSpecificStats,
} from "@/lib/modules/ticket/ticket.service";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await requireAuth();
  const userRole =
    (session.user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE") || "EMPLOYEE";
  const userId = session.user.id;

  const resolvedParams = await searchParams;
  const rawQ = resolvedParams["q"];
  const rawStatus = resolvedParams["status"];
  const rawPriority = resolvedParams["priority"];

  const filters = {
    search:
      typeof rawQ === "string"
        ? rawQ
        : Array.isArray(rawQ)
          ? rawQ[0] || ""
          : "",
    status: (typeof rawStatus === "string"
      ? rawStatus
      : Array.isArray(rawStatus)
        ? rawStatus[0] || ""
        : "") as TicketStatus | "",
    priority: (typeof rawPriority === "string"
      ? rawPriority
      : Array.isArray(rawPriority)
        ? rawPriority[0] || ""
        : "") as TicketPriority | "",
  };

  const needsRoleSpecificStats =
    userRole === "IT_STAFF" || userRole === "EMPLOYEE";
  const needsGlobalData = userRole === "IT_STAFF" || userRole === "EMPLOYEE";

  const [
    tickets,
    scopedStats,
    roleSpecificStats,
    unfilteredAllTickets,
    globalStats,
  ] = await Promise.all([
    getTickets(),
    getDashboardStats(),
    needsRoleSpecificStats
      ? getRoleSpecificStats()
      : Promise.resolve(undefined),
    needsGlobalData ? getAllTickets() : Promise.resolve([]),
    needsGlobalData ? getGlobalDashboardStats() : Promise.resolve(undefined),
  ]);

  const assignedTickets =
    userRole === "IT_STAFF"
      ? tickets.filter((t) => t.assignedTo?.id === userId)
      : tickets;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Tickets
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage and track IT support tickets
          </p>
        </div>
        {userRole === "EMPLOYEE" && (
          <div className="sm:shrink-0">
            <TicketDialog />
          </div>
        )}
      </div>

      {userRole === "IT_STAFF" || userRole === "EMPLOYEE" ? (
        <TicketTabs
          role={userRole}
          myTickets={assignedTickets}
          allTickets={unfilteredAllTickets}
          scopedStats={scopedStats}
          globalStats={globalStats!}
          roleSpecificStats={roleSpecificStats}
        />
      ) : (
        <>
          <DashboardCards stats={scopedStats} role={userRole} />
          <TicketListWithFilters
            initialTickets={tickets}
            initialFilters={filters}
            userRole={userRole}
          />
        </>
      )}
    </div>
  );
}
