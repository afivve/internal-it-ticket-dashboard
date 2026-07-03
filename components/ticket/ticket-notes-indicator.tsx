"use client";

import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TicketNotesIndicatorProps {
  notes: string;
}

export function TicketNotesIndicator({ notes }: TicketNotesIndicatorProps) {
  const [open, setOpen] = useState(false);

  if (!notes) return null;

  const preview = notes.length > 120 ? `${notes.slice(0, 120)}…` : notes;

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(true);
              }}
              className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
              aria-label="View ticket notes"
            >
              <MessageSquareText className="h-3.5 w-3.5" />
            </button>
          }
        />
        <TooltipContent side="top" className="max-w-70 text-xs">
          {preview}
        </TooltipContent>
      </Tooltip>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ticket Notes</DialogTitle>
          </DialogHeader>
          <p className="text-sm whitespace-pre-wrap text-gray-700">{notes}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
