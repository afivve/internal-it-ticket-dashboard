"use client";

import { useState, useCallback, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { TicketList } from "./ticket-list";
import { TicketListSkeleton } from "./ticket-list-skeleton";
import { SearchFilters, FilterState } from "./search-filters";
import { AlertCircle } from "lucide-react";
import { SortSelector, SortState } from "./sort-selector";
import { TicketStatus, TicketPriority } from "@/generated/prisma/enums";
import {
  TicketSortBy,
  TicketSortOrder,
  TicketWithRelations,
} from "@/types/ticket.dto";
import { getTickets } from "@/lib/modules/ticket/ticket.service";

interface TicketListWithFiltersProps {
  initialTickets: TicketWithRelations[];
  initialFilters?: {
    search?: string;
    status?: TicketStatus | "";
    priority?: TicketPriority | "";
  };
  initialSort?: {
    sortBy?: TicketSortBy;
    sortOrder?: TicketSortOrder;
  };
  userRole?: "ADMIN" | "IT_STAFF" | "EMPLOYEE";

  clientSideOnly?: boolean;
}

function applyFiltersAndSort(
  source: TicketWithRelations[],
  filters: FilterState,
  sort: SortState,
): TicketWithRelations[] {
  let result = [...source];

  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.assignedTo?.name.toLowerCase().includes(q),
    );
  }

  if (filters.status) {
    result = result.filter((t) => t.status === filters.status);
  }

  if (filters.priority) {
    result = result.filter((t) => t.priority === filters.priority);
  }

  const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const statusOrder = { OPEN: 0, IN_PROGRESS: 1, RESOLVED: 2, CLOSED: 3 };

  result.sort((a, b) => {
    let cmp = 0;
    if (sort.sortBy === "createdAt") {
      cmp = a.createdAt.getTime() - b.createdAt.getTime();
    } else if (sort.sortBy === "priority") {
      cmp = priorityOrder[a.priority] - priorityOrder[b.priority];
    } else if (sort.sortBy === "status") {
      cmp = statusOrder[a.status] - statusOrder[b.status];
    }
    return sort.sortOrder === "asc" ? cmp : -cmp;
  });

  return result;
}

export function TicketListWithFilters({
  initialTickets,
  initialFilters,
  initialSort,
  userRole: initialRole,
  clientSideOnly = false,
}: TicketListWithFiltersProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isPending, startTransition] = useTransition();
  const [serverTickets, setServerTickets] =
    useState<TicketWithRelations[]>(initialTickets);
  const [filters, setFilters] = useState<FilterState>({
    search: initialFilters?.search || "",
    status: initialFilters?.status || "",
    priority: initialFilters?.priority || "",
  });
  const [sort, setSort] = useState<SortState>({
    sortBy: initialSort?.sortBy || "createdAt",
    sortOrder: initialSort?.sortOrder || "desc",
  });
  const [error, setError] = useState<string | null>(null);

  const userRole = initialRole || session?.user?.role;
  const userId = session?.user?.id;

  const canEdit = (ticket: TicketWithRelations) => {
    if (
      userRole === "EMPLOYEE" &&
      ticket.createdBy.id === userId &&
      ticket.status === "OPEN"
    )
      return true;
    return false;
  };

  const canDelete = (ticket: TicketWithRelations) => {
    if (userRole === "ADMIN") return true;

    if (
      userRole === "EMPLOYEE" &&
      ticket.createdBy.id === userId &&
      ticket.status === "OPEN"
    )
      return true;

    return false;
  };

  const canAssign = userRole === "ADMIN";
  const canChangeStatus = (ticket: TicketWithRelations) => {
    if (userRole === "ADMIN") return true;
    if (userRole === "IT_STAFF") return ticket.assignedTo?.id === userId;
    return false;
  };

  const clientTickets = useMemo(
    () =>
      clientSideOnly ? applyFiltersAndSort(initialTickets, filters, sort) : [],
    [clientSideOnly, initialTickets, filters, sort],
  );

  const tickets = clientSideOnly ? clientTickets : serverTickets;

  const fetchFilteredTickets = useCallback(
    async (newFilters: FilterState, newSort: SortState) => {
      if (clientSideOnly) return;
      setError(null);
      try {
        const result = await getTickets({
          search: newFilters.search,
          status: newFilters.status,
          priority: newFilters.priority,
          sortBy: newSort.sortBy,
          sortOrder: newSort.sortOrder,
        });
        setServerTickets(result);
      } catch (err) {
        console.error("Failed to fetch tickets:", err);
        setError("Failed to load tickets. Please try again.");
      }
    },
    [clientSideOnly],
  );

  const handleFiltersChange = useCallback(
    (newFilters: FilterState) => {
      setFilters(newFilters);
      if (!clientSideOnly) {
        startTransition(() => {
          fetchFilteredTickets(newFilters, sort);
        });
      }
    },
    [clientSideOnly, sort, fetchFilteredTickets],
  );

  const handleSortChange = useCallback(
    (newSort: SortState) => {
      setSort(newSort);
      if (!clientSideOnly) {
        startTransition(() => {
          fetchFilteredTickets(filters, newSort);
        });
      }
    },
    [clientSideOnly, filters, fetchFilteredTickets],
  );

  const handleTicketUpdated = useCallback(() => {
    if (clientSideOnly) {
      router.refresh();
    } else {
      startTransition(() => {
        fetchFilteredTickets(filters, sort);
        router.refresh();
      });
    }
  }, [clientSideOnly, filters, sort, fetchFilteredTickets, router]);

  const handleTicketDeleted = useCallback(() => {
    if (clientSideOnly) {
      router.refresh();
    } else {
      startTransition(() => {
        fetchFilteredTickets(filters, sort);
        router.refresh();
      });
    }
  }, [clientSideOnly, filters, sort, fetchFilteredTickets, router]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
        <SearchFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
        />
        <div className="hidden h-5 w-px bg-gray-200 sm:block" />
        <SortSelector sort={sort} onSortChange={handleSortChange} />
      </div>

      {isPending && !clientSideOnly ? (
        <TicketListSkeleton />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white py-16 text-center">
          <div className="mb-4 rounded-full bg-red-50 p-3">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <h3 className="mb-1 text-base font-semibold text-gray-900">
            Error loading tickets
          </h3>
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      ) : (
        <TicketList
          tickets={tickets}
          onTicketUpdated={handleTicketUpdated}
          onTicketDeleted={handleTicketDeleted}
          currentSort={sort}
          onSortChange={handleSortChange}
          canEdit={canEdit}
          canDelete={canDelete}
          canAssign={canAssign}
          canChangeStatus={canChangeStatus}
          currentUserId={userId}
        />
      )}
    </div>
  );
}
