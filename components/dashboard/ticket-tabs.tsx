"use client";

import { useState } from "react";
import { TicketListWithFilters } from "@/components/ticket/ticket-list-with-filters";
import { DashboardCards } from "@/components/dashboard/dashboard-cards";
import { TicketWithRelations, DashboardStats } from "@/types/ticket.dto";
import { cn } from "@/lib/utils/utils";

interface RoleSpecificStats {
  assignedToMe?: number;
  myOpenTickets?: number;
  myResolvedTickets?: number;
  inProgressAssigned?: number;
  resolvedAssigned?: number;
}

interface TicketTabsProps {
  role: "IT_STAFF" | "EMPLOYEE";
  myTickets: TicketWithRelations[];
  allTickets: TicketWithRelations[];
  scopedStats: DashboardStats;
  globalStats: DashboardStats;
  roleSpecificStats?: RoleSpecificStats;
}

interface Tab {
  id: "focused" | "all";
  label: string;
  count: number;
}

export function TicketTabs({
  role,
  myTickets,
  allTickets,
  scopedStats,
  globalStats,
  roleSpecificStats,
}: TicketTabsProps) {
  const focusedLabel = role === "IT_STAFF" ? "Assigned to Me" : "My Tickets";

  const tabs: Tab[] = [
    { id: "focused", label: focusedLabel, count: myTickets.length },
    { id: "all", label: "All Tickets", count: allTickets.length },
  ];

  const [activeTab, setActiveTab] = useState<"focused" | "all">("focused");

  const isFocused = activeTab === "focused";
  const currentTickets = isFocused ? myTickets : allTickets;

  const cardStats = isFocused ? scopedStats : globalStats;
  const cardRole = isFocused ? role : "ADMIN";
  const cardRoleSpecific = isFocused ? roleSpecificStats : undefined;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "relative -mb-px inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "border-primary text-primary border-b-2"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums",
                activeTab === tab.id
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <DashboardCards
        stats={cardStats}
        role={cardRole}
        roleSpecificStats={cardRoleSpecific}
      />

      <TicketListWithFilters
        initialTickets={currentTickets}
        userRole={role}
        clientSideOnly
      />
    </div>
  );
}
