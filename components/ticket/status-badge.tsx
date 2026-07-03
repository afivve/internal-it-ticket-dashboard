import { TicketStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils/utils";

interface StatusBadgeProps {
  status: TicketStatus;
  className?: string;
}

const statusConfig: Record<
  TicketStatus,
  { label: string; bg: string; text: string }
> = {
  OPEN: {
    label: "Open",
    bg: "bg-yellow-600",
    text: "text-white",
  },
  IN_PROGRESS: {
    label: "Progress",
    bg: "bg-cyan-600",
    text: "text-white",
  },
  RESOLVED: {
    label: "Resolved",
    bg: "bg-emerald-600",
    text: "text-white",
  },
  CLOSED: {
    label: "Closed",
    bg: "bg-slate-500",
    text: "text-white",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex w-24 items-center justify-center rounded px-2 py-0.5 text-xs font-semibold tracking-wide uppercase",
        config.bg,
        config.text,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
