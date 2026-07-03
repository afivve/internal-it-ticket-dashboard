"use client";

import { useState } from "react";
import { TicketStatus, TicketPriority } from "@/generated/prisma/enums";
import { StatusBadge } from "./status-badge";
import { PriorityBadge } from "./priority-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { updateTicketStatus } from "@/lib/modules/ticket/ticket.service";

const ALL_STATUSES: TicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

const statusLabels: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

interface StatusUpdateDialogProps {
  ticketId: string;
  currentStatus: TicketStatus;
  onSuccess: () => void;
  readOnly?: boolean;
}

export function StatusUpdateDialog({
  ticketId,
  currentStatus,
  onSuccess,
  readOnly = false,
}: StatusUpdateDialogProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<TicketStatus>(currentStatus);
  const [isLoading, setIsLoading] = useState(false);

  if (readOnly) {
    return <StatusBadge status={currentStatus} />;
  }

  const handleStatusChange = async () => {
    if (status === currentStatus) {
      setOpen(false);
      return;
    }

    setIsLoading(true);

    try {
      const result = await updateTicketStatus(ticketId, { status });

      if (!result.success) {
        toast.error(result.error || "Failed to update status");
        return;
      }

      toast.success("Status updated successfully");
      setOpen(false);
      onSuccess();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="group h-auto p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <span className="inline-flex items-center gap-1 rounded ring-1 ring-transparent transition-all group-hover:ring-white/40">
              <StatusBadge status={currentStatus} />

              <span className="inline-flex items-center self-stretch rounded bg-black/20 px-1 text-white transition-colors group-hover:bg-black/30">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </span>
          </Button>
        }
      />

      <DialogContent className="sm:max-w-100">
        <DialogHeader>
          <DialogTitle>Update Status</DialogTitle>
          <DialogDescription>
            Change the status of this ticket.
          </DialogDescription>
        </DialogHeader>
        <div className="">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">New Status</label>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as TicketStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusLabels[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleStatusChange}
                disabled={isLoading || status === currentStatus}
              >
                {isLoading ? "Updating..." : "Update Status"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
