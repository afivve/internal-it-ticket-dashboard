"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Pencil } from "lucide-react";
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
import { TicketForm } from "./ticket-form";
import { TicketWithRelations } from "@/types/ticket.dto";

interface EditTicketDialogProps {
  ticket: TicketWithRelations;
  canSelectAssignee?: boolean;
  onSuccess: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export function EditTicketDialog({
  ticket,
  canSelectAssignee = false,
  onSuccess,
  open: openProp,
  onOpenChange: onOpenChangeProp,
  hideTrigger = false,
}: EditTicketDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = openProp !== undefined ? openProp : internalOpen;
  const setOpen = onOpenChangeProp || setInternalOpen;
  const { data: session } = useSession();

  const userRole = session?.user?.role;

  const canChangeAssignee =
    canSelectAssignee && ticket.status === "OPEN" && userRole !== "EMPLOYEE";

  const handleSuccess = () => {
    setOpen(false);
    toast.success("Ticket updated successfully");
    onSuccess();
  };

  const handleError = (error: string) => {
    toast.error(error);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger
          render={
            <Button variant="ghost" size="sm">
              <Pencil className="mr-1 h-4 w-4" />
              Edit
            </Button>
          }
        />
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Ticket</DialogTitle>
          <DialogDescription>
            {canChangeAssignee
              ? "Update the ticket details below."
              : "Ticket is being processed. Only notes can be updated."}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <TicketForm
            mode="edit"
            ticketId={ticket.id}
            canSelectAssignee={canChangeAssignee}
            initialData={{
              title: ticket.title,
              category: ticket.category,
              priority: ticket.priority,
              notes: ticket.notes,
              status: ticket.status,
            }}
            onSuccess={handleSuccess}
            onError={handleError}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
