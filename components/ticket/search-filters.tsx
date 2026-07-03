"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TicketStatus, TicketPriority } from "@/generated/prisma/enums";
import { Search, X } from "lucide-react";

export type FilterState = {
  search: string;
  status: TicketStatus | "";
  priority: TicketPriority | "";
};

interface SearchFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

export function SearchFilters({
  filters,
  onFiltersChange,
}: SearchFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value });
  };

  const handleStatusChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      status: !value || value === "all" ? "" : (value as TicketStatus),
    });
  };

  const handlePriorityChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      priority: !value || value === "all" ? "" : (value as TicketPriority),
    });
  };

  const handleClearFilters = () => {
    onFiltersChange({ search: "", status: "", priority: "" });
  };

  const hasActiveFilters = filters.search || filters.status || filters.priority;

  return (
    <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative w-full sm:min-w-48 sm:flex-1">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
        <Input
          type="text"
          placeholder="Search by title, category or assignee..."
          value={filters.search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="h-9 pl-8 text-sm"
        />
        {filters.search && (
          <button
            onClick={() => handleSearchChange("")}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={filters.priority || "all"}
          onValueChange={handlePriorityChange}
        >
          <SelectTrigger className="h-9 flex-1 text-sm sm:w-32">
            <SelectValue>
              {filters.priority ? (
                <span className="font-medium">
                  {
                    { LOW: "Low", MEDIUM: "Medium", HIGH: "High" }[
                      filters.priority
                    ]
                  }
                </span>
              ) : (
                <span className="text-muted-foreground">Priority</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value={TicketPriority.LOW}>Low</SelectItem>
            <SelectItem value={TicketPriority.MEDIUM}>Medium</SelectItem>
            <SelectItem value={TicketPriority.HIGH}>High</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.status || "all"}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger className="h-9 flex-1 text-sm sm:w-36">
            <SelectValue>
              {filters.status ? (
                <span className="font-medium">
                  {
                    {
                      OPEN: "Open",
                      IN_PROGRESS: "In Progress",
                      RESOLVED: "Resolved",
                      CLOSED: "Closed",
                    }[filters.status]
                  }
                </span>
              ) : (
                <span className="text-muted-foreground">Status</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value={TicketStatus.OPEN}>Open</SelectItem>
            <SelectItem value={TicketStatus.IN_PROGRESS}>
              In Progress
            </SelectItem>
            <SelectItem value={TicketStatus.RESOLVED}>Resolved</SelectItem>
            <SelectItem value={TicketStatus.CLOSED}>Closed</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-sm transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        )}
      </div>
    </div>
  );
}
