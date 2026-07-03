"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/utils";

export type SortBy = "createdAt" | "priority" | "status";
export type SortOrder = "asc" | "desc";

export type SortState = {
  sortBy: SortBy;
  sortOrder: SortOrder;
};

interface SortSelectorProps {
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  className?: string;
}

const sortLabels: Record<SortBy, string> = {
  createdAt: "Created Date",
  priority: "Priority",
  status: "Status",
};

export function SortSelector({
  sort,
  onSortChange,
  className,
}: SortSelectorProps) {
  const handleSortByChange = (value: string | null) => {
    if (!value) return;
    onSortChange({ ...sort, sortBy: value as SortBy });
  };

  const toggleSortOrder = () => {
    onSortChange({
      ...sort,
      sortOrder: sort.sortOrder === "asc" ? "desc" : "asc",
    });
  };

  const SortIcon = sort.sortOrder === "asc" ? ArrowUp : ArrowDown;

  const currentSortLabel = sortLabels[sort.sortBy];

  return (
    <div className={cn("flex w-full items-center gap-2 sm:w-auto", className)}>
      <span className="text-muted-foreground shrink-0 text-sm font-medium">
        Sort:
      </span>

      <Select value={sort.sortBy} onValueChange={handleSortByChange}>
        <SelectTrigger className="h-9 flex-1 sm:w-[140px]">
          <SelectValue>
            <span className="font-medium">{currentSortLabel}</span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {Object.entries(sortLabels).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        size="sm"
        onClick={toggleSortOrder}
        className="h-9 w-9 shrink-0 rounded"
        title={
          sort.sortOrder === "asc"
            ? `Ascending by ${currentSortLabel}`
            : `Descending by ${currentSortLabel}`
        }
        aria-label={`Sort by ${currentSortLabel} ${sort.sortOrder === "asc" ? "ascending" : "descending"}`}
      >
        <SortIcon className="h-4 w-4" />
      </Button>
    </div>
  );
}
