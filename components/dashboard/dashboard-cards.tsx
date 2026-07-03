"use client";

import { Card, CardContent } from "@/components/ui/card";
import { DashboardStats } from "@/types/ticket.dto";
import {
  Ticket,
  CircleDot,
  Clock,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils/utils";

interface RoleSpecificStats {
  assignedToMe?: number;
  myOpenTickets?: number;
  myResolvedTickets?: number;
  inProgressAssigned?: number;
  resolvedAssigned?: number;
}

interface DashboardCardsProps {
  stats: DashboardStats;
  roleSpecificStats?: RoleSpecificStats;
  role?: "ADMIN" | "IT_STAFF" | "EMPLOYEE";
}

interface StatCardConfig {
  key: string;
  label: string;
  value: number;
  icon: LucideIcon;
  iconColor?: string;
  bgColor?: string;
  emphasis?: boolean;
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconColor,
  bgColor,
  emphasis,
}: StatCardConfig) {
  return (
    <Card size="sm" className="shadow-none">
      <CardContent className="flex items-center gap-3 px-5 py-4">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
            emphasis
              ? "bg-blue-50 text-blue-600"
              : bgColor || "bg-gray-50 text-gray-500",
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-xl leading-tight font-semibold text-gray-900">
            {value}
          </span>
          <span className="text-muted-foreground text-xs leading-tight">
            {label}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardCards({
  stats,
  roleSpecificStats,
  role = "ADMIN",
}: DashboardCardsProps) {
  const overviewCards: StatCardConfig[] = [
    {
      key: "total",
      label: "Total Tickets",
      value: stats.totalTickets,
      icon: Ticket,
      bgColor: "bg-gray-50",
      iconColor: "text-gray-600",
    },
    {
      key: "open",
      label: "Open",
      value: stats.openTickets,
      icon: CircleDot,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      key: "inProgress",
      label: "In Progress",
      value: stats.inProgressTickets,
      icon: Clock,
      bgColor: "bg-amber-50",
      iconColor: "text-amber-600",
    },
    {
      key: "highPriority",
      label: "High Priority",
      value: stats.highPriorityTickets,
      icon: AlertTriangle,
      bgColor: "bg-red-50",
      iconColor: "text-red-600",
    },
  ];

  let roleCards: StatCardConfig[] = [];
  if (role === "IT_STAFF" && roleSpecificStats) {
    roleCards = [
      {
        key: "assignedToMe",
        label: "Assigned to Me",
        value: roleSpecificStats.assignedToMe ?? 0,
        icon: UserCheck,
        bgColor: "bg-blue-50",
        iconColor: "text-blue-600",
        emphasis: true,
      },
      {
        key: "inProgressAssigned",
        label: "In Progress",
        value: roleSpecificStats.inProgressAssigned ?? 0,
        icon: Clock,
        bgColor: "bg-amber-50",
        iconColor: "text-amber-600",
      },
      {
        key: "resolvedAssigned",
        label: "Resolved",
        value: roleSpecificStats.resolvedAssigned ?? 0,
        icon: CheckCircle2,
        bgColor: "bg-emerald-50",
        iconColor: "text-emerald-600",
      },
      {
        key: "highPriority",
        label: "High Priority",
        value: stats.highPriorityTickets,
        icon: AlertTriangle,
        bgColor: "bg-red-50",
        iconColor: "text-red-600",
      },
    ];
  } else if (role === "EMPLOYEE" && roleSpecificStats) {
    roleCards = [
      {
        key: "myTickets",
        label: "My Tickets",
        value: stats.totalTickets,
        icon: Ticket,
        bgColor: "bg-blue-50",
        iconColor: "text-blue-600",
        emphasis: true,
      },
      {
        key: "myOpenTickets",
        label: "Open",
        value: roleSpecificStats.myOpenTickets ?? 0,
        icon: CircleDot,
        bgColor: "bg-blue-50",
        iconColor: "text-blue-600",
      },
      {
        key: "myResolvedTickets",
        label: "Resolved",
        value: roleSpecificStats.myResolvedTickets ?? 0,
        icon: CheckCircle2,
        bgColor: "bg-emerald-50",
        iconColor: "text-emerald-600",
      },
      {
        key: "highPriority",
        label: "High Priority",
        value: stats.highPriorityTickets,
        icon: AlertTriangle,
        bgColor: "bg-red-50",
        iconColor: "text-red-600",
      },
    ];
  }

  const cards = roleCards.length > 0 ? roleCards : overviewCards;
  const cols =
    cards.length <= 3
      ? "grid-cols-1 sm:grid-cols-3"
      : "grid-cols-2 lg:grid-cols-4";

  return (
    <div className={cn("grid gap-3", cols)}>
      {cards.map(({ key, ...card }) => (
        <StatCard key={key} {...card} />
      ))}
    </div>
  );
}
