"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, AlertCircle, Tag, Flag, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createTicketSchema,
  type CreateTicketInput,
} from "@/lib/modules/ticket/ticket.validation";
import {
  createTicket,
  updateTicket,
} from "@/lib/modules/ticket/ticket.service";
import { getUsers } from "@/lib/modules/user/user.service";
import { cn } from "@/lib/utils/utils";

interface UserOption {
  id: string;
  name: string;
  email: string;
}

interface TicketFormProps {
  mode?: "create" | "edit";
  ticketId?: string;
  canSelectAssignee?: boolean;
  initialData?: {
    title: string;
    category: string;
    priority: "LOW" | "MEDIUM" | "HIGH";
    notes: string | null;
    assignedToId?: string | null;
    status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  };
  onSuccess: () => void;
  onError: (error: string) => void;
  setIsSubmitting?: (loading: boolean) => void;
}

const CATEGORIES = ["Hardware", "Software", "Network", "Other"] as const;

export function TicketForm({
  mode = "create",
  ticketId,
  initialData,
  onSuccess,
  onError,
  setIsSubmitting,
}: TicketFormProps) {
  const [isSubmitting, setIsSubmittingLocal] = useState(false);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      title: initialData?.title || "",
      category: initialData?.category || "",
      priority: initialData?.priority || undefined,
      notes: initialData?.notes || "",
    },
  });

  const selectedPriority = watch("priority");
  const selectedCategory = watch("category");

  useEffect(() => {
    async function loadUsers() {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch {
        console.error("Failed to fetch users");
      } finally {
        setIsLoadingUsers(false);
      }
    }
    loadUsers();
  }, []);

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        category: initialData.category,
        priority: initialData.priority,
        notes: initialData.notes || "",
      });
    }
  }, [initialData, reset]);

  const onSubmit = async (data: CreateTicketInput) => {
    setIsSubmittingLocal(true);
    setIsSubmitting?.(true);

    try {
      let result;

      if (mode === "edit" && ticketId) {
        result = await updateTicket(ticketId, data);
      } else {
        result = await createTicket(data);
      }

      if (!result.success) {
        onError(result.error || `Failed to ${mode} ticket`);
        return;
      }

      reset();
      onSuccess();
    } catch {
      onError("An unexpected error occurred");
    } finally {
      setIsSubmittingLocal(false);
      setIsSubmitting?.(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "ring-2 ring-red-500/20 border-red-500";
      case "MEDIUM":
        return "ring-2 ring-amber-500/20 border-amber-500";
      case "LOW":
        return "ring-2 ring-emerald-500/20 border-emerald-500";
      default:
        return "";
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Title */}
      <div className="space-y-1.5">
        <label
          htmlFor="title"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <span className="text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
          </span>
          Issue Title <span className="text-red-500">*</span>
        </label>
        <Input
          id="title"
          placeholder="Brief description of the issue"
          className={cn(
            "h-10",
            errors.title && "border-red-500 focus-visible:ring-red-500",
          )}
          {...register("title")}
        />
        {errors.title && (
          <p className="flex items-center gap-1 text-sm text-red-500">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Category - Dropdown */}
      <div className="space-y-1.5">
        <label
          htmlFor="category"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <span className="text-muted-foreground">
            <Tag className="h-4 w-4" />
          </span>
          Category <span className="text-red-500">*</span>
        </label>
        <Select
          value={selectedCategory || ""}
          onValueChange={(value) => {
            if (value) setValue("category", value);
          }}
        >
          <SelectTrigger
            className={cn(
              "h-10",
              errors.category && "border-red-500 focus-visible:ring-red-500",
              !errors.category && selectedCategory && "border-green-500",
            )}
          >
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && (
          <p className="flex items-center gap-1 text-sm text-red-500">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.category.message}
          </p>
        )}
      </div>

      {/* Priority */}
      <div className="space-y-1.5">
        <label
          htmlFor="priority"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <span className="text-muted-foreground">
            <Flag className="h-4 w-4" />
          </span>
          Priority <span className="text-red-500">*</span>
        </label>
        <Select
          value={selectedPriority || ""}
          onValueChange={(value) => {
            if (value) setValue("priority", value as "LOW" | "MEDIUM" | "HIGH");
          }}
        >
          <SelectTrigger
            className={cn(
              "h-10",
              !errors.priority &&
                selectedPriority &&
                getPriorityColor(selectedPriority),
              errors.priority && "border-red-500 focus-visible:ring-red-500",
            )}
          >
            <SelectValue placeholder="Select priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="LOW">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Low
              </div>
            </SelectItem>
            <SelectItem value="MEDIUM">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Medium
              </div>
            </SelectItem>
            <SelectItem value="HIGH">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                High
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
        {errors.priority && (
          <p className="flex items-center gap-1 text-sm text-red-500">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.priority.message}
          </p>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <label
          htmlFor="notes"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <span className="text-muted-foreground">
            <FileText className="h-4 w-4" />
          </span>
          Additional Notes
        </label>
        <Textarea
          id="notes"
          placeholder="Provide any additional details that might help resolve the issue..."
          rows={4}
          className={cn(
            "resize-none",
            errors.notes && "border-red-500 focus-visible:ring-red-500",
          )}
          {...register("notes")}
        />
        {errors.notes && (
          <p className="flex items-center gap-1 text-sm text-red-500">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.notes.message}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="submit" disabled={isSubmitting} className="min-w-[120px]">
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {mode === "edit" ? "Updating..." : "Creating..."}
            </>
          ) : mode === "edit" ? (
            "Update Ticket"
          ) : (
            "Create Ticket"
          )}
        </Button>
      </div>
    </form>
  );
}
