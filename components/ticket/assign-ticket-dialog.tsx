"use client";

import { useState, useEffect } from "react";
import { UserCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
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
import { TicketWithRelations } from "@/types/ticket.dto";
import { getITStaffUsers } from "@/lib/modules/user/user.service";
import { updateTicket } from "@/lib/modules/ticket/ticket.service";

interface ITStaffUser {
  id: string;
  name: string;
  email: string;
}

interface AssignTicketDialogProps {
  ticket: TicketWithRelations;
  onSuccess: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export function AssignTicketDialog({
  ticket,
  onSuccess,
  open: openProp,
  onOpenChange: onOpenChangeProp,
  hideTrigger = false,
}: AssignTicketDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = openProp !== undefined ? openProp : internalOpen;
  const setOpen = onOpenChangeProp ?? setInternalOpen;

  const [itStaff, setITStaff] = useState<ITStaffUser[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(
    ticket.assignedTo?.id ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedStaff = itStaff.find((staff) => staff.id === selectedId);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getITStaffUsers()
      .then((staff) => {
        if (cancelled) return;
        setITStaff(staff);
        setSelectedId(ticket.assignedTo?.id ?? "");
        setIsLoadingStaff(false);
      })
      .catch(() => {
        if (cancelled) return;
        toast.error("Failed to load IT Staff list");
        setIsLoadingStaff(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, ticket.assignedTo?.id]);

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const result = await updateTicket(ticket.id, {
        assignedToId: selectedId === "unassigned" ? null : selectedId || null,
      });
      if (result.success) {
        toast.success("Ticket assigned successfully");
        setOpen(false);
        onSuccess();
      } else {
        toast.error(result.error || "Failed to assign ticket");
      }
    } catch {
      toast.error("Failed to assign ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger
          render={
            <Button variant="ghost" size="sm" aria-label="Assign ticket">
              <UserCheck className="h-4 w-4" />
              Assign
            </Button>
          }
        />
      )}

      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Assign Ticket</DialogTitle>
          <DialogDescription className="mt-1 line-clamp-2 font-medium">
            {ticket.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Assign to IT Staff</label>

            {isLoadingStaff ? (
              <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading staff...
              </div>
            ) : (
              <Select
                value={selectedId || "unassigned"}
                onValueChange={(v) => setSelectedId(v ?? "unassigned")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select IT Staff">
                    {selectedId === "unassigned"
                      ? "Unassigned"
                      : (selectedStaff?.name ?? "Select IT Staff")}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>

                  {itStaff.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSave}
              disabled={isSubmitting || isLoadingStaff}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Assignment"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
