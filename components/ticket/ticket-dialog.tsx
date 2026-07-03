"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Plus } from "lucide-react";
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

export function TicketDialog() {
  const router = useRouter();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userRole = session?.user?.role;
  const canCreateTicket = userRole === "ADMIN" || userRole === "EMPLOYEE";
  const canAssignTickets = userRole === "ADMIN" || userRole === "IT_STAFF";

  const handleSuccess = () => {
    setOpen(false);
    setIsSubmitting(false);
    toast.success("Ticket created successfully");
    router.refresh();
  };

  const handleError = (error: string) => {
    setIsSubmitting(false);
    toast.error(error);
  };

  if (!canCreateTicket) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" />
            <span>New Ticket</span>
          </Button>
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[520px]">
        <DialogHeader className="space-y-1.5">
          <DialogTitle>Create New Ticket</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new support ticket.
          </DialogDescription>
        </DialogHeader>
        <div className="pt-2">
          <TicketForm
            canSelectAssignee={canAssignTickets}
            onSuccess={handleSuccess}
            onError={handleError}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
