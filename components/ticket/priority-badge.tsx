import { TicketPriority } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils/utils";

interface PriorityBadgeProps {
  priority: TicketPriority;
  className?: string;
}

const priorityConfig: Record<
  TicketPriority,
  { label: string; bg: string; text: string }
> = {
  HIGH: {
    label: "High",
    bg: "bg-rose-800",
    text: "text-white",
  },
  MEDIUM: {
    label: "Medium",
    bg: "bg-amber-600",
    text: "text-white",
  },
  LOW: {
    label: "Low",
    bg: "bg-sky-600",
    text: "text-white",
  },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = priorityConfig[priority];

  return (
    <span
      className={cn(
        "inline-flex w-20 items-center justify-center rounded px-2 py-0.5 text-xs font-semibold tracking-wide uppercase",
        config.bg,
        config.text,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
