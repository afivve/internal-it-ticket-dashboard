"use server";

import { ticketRepository } from "@/lib/modules/ticket/ticket.repository";
import { CreateTicketInput, createTicketSchema, UpdateTicketInput, updateTicketSchema, UpdateTicketStatusInput, updateTicketStatusSchema } from "@/lib/modules/ticket/ticket.validation";
import { ActionResult, DashboardStats, TicketWithRelations, TicketSortBy, TicketSortOrder } from "../../../types/ticket.dto";
import { TicketStatus, TicketPriority } from "@/generated/prisma/enums";
import {
  getCurrentUser,
  canCreateTicket,
  canViewTicket,
  canEditTicket,
  canDeleteTicket,
  canAssignTicket,
  canChangeStatus,

} from "@/lib/modules/auth";

export type GetTicketsParams = {
  search?: string;
  status?: TicketStatus | "";
  priority?: TicketPriority | "";
  sortBy?: TicketSortBy;
  sortOrder?: TicketSortOrder;
};

export async function getTickets(params?: GetTicketsParams) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return ticketRepository.findMany({
    search: params?.search,
    status: params?.status,
    priority: params?.priority,
    sortBy: params?.sortBy,
    sortOrder: params?.sortOrder,
    viewerId: user.id,
    viewerRole: user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE",
  });
}

/**
 * Fetch ALL tickets without role-based filtering.
 * Used by EMPLOYEE "All Tickets" tab — shows all tickets across the org.
 */
export async function getAllTickets(params?: GetTicketsParams) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return ticketRepository.findAll({
    search: params?.search,
    status: params?.status,
    priority: params?.priority,
    sortBy: params?.sortBy,
    sortOrder: params?.sortOrder,
  });
}

export async function getGlobalDashboardStats(): Promise<DashboardStats> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return ticketRepository.getGlobalStats();
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return ticketRepository.getStats({
    viewerId: user.id,
    viewerRole: user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE",
  });
}

export async function getRoleSpecificStats(): Promise<{
  assignedToMe?: number;
  myOpenTickets?: number;
  myResolvedTickets?: number;
  inProgressAssigned?: number;
  resolvedAssigned?: number;
  highPriorityAssigned?: number;
  highPriorityMyTickets?: number;
}> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return ticketRepository.getRoleSpecificStats({
    viewerId: user.id,
    viewerRole: user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE",
  });
}

export async function getTicketById(id: string) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const ticket = await ticketRepository.findById(id);

  if (!ticket) {
    return null;
  }


  const userRole = user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE";
  if (!canViewTicket(userRole, user.id, ticket)) {
    return null;
  }

  return ticket;
}

export async function createTicket(
  input: CreateTicketInput
): Promise<ActionResult<TicketWithRelations>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized" };
  }


  if (!canCreateTicket(user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE")) {
    return { success: false, error: "You do not have permission to create tickets" };
  }

  const validated = createTicketSchema.safeParse(input);

  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  try {

    const ticket = await ticketRepository.create({
      title: validated.data.title,
      category: validated.data.category,
      priority: validated.data.priority,
      notes: validated.data.notes,
      createdById: user.id,
      assignedToId: null,
    });

    return { success: true, data: ticket };
  } catch (error) {
    console.error("Failed to create ticket:", error);
    return { success: false, error: "Failed to create ticket" };
  }
}

export async function updateTicket(
  id: string,
  input: UpdateTicketInput
): Promise<ActionResult<TicketWithRelations>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  console.log("input =====", JSON.stringify(input, null, 2))

  const validated = updateTicketSchema.safeParse(input);

  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  const existingTicket = await ticketRepository.findById(id);

  if (!existingTicket) {
    return { success: false, error: "Ticket not found" };
  }


  const userRole = user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE";
  const isAssignOnlyUpdate = validated.data.assignedToId !== undefined &&
    validated.data.title === undefined &&
    validated.data.category === undefined &&
    validated.data.priority === undefined &&
    validated.data.notes === undefined;

  if (!isAssignOnlyUpdate && !canEditTicket(userRole, user.id, existingTicket)) {
    return { success: false, error: "You do not have permission to edit this ticket" };
  }


  if ((input.assignedToId !== undefined) && !canAssignTicket(userRole, user.id, existingTicket)) {
    return { success: false, error: "You do not have permission to assign tickets" };
  }

  const hasUpdates = validated.data.title !== undefined ||
    validated.data.category !== undefined ||
    validated.data.priority !== undefined ||
    validated.data.notes !== undefined ||
    validated.data.assignedToId !== undefined;

  if (!hasUpdates) {
    return { success: false, error: "No fields to update" };
  }

  try {
    const ticket = await ticketRepository.update(id, {
      title: validated.data.title,
      category: validated.data.category,
      priority: validated.data.priority,
      notes: validated.data.notes,
      assignedToId: validated.data.assignedToId,
    });

    return { success: true, data: ticket };
  } catch (error) {
    console.error("Failed to update ticket:", error);
    return { success: false, error: "Failed to update ticket" };
  }
}

export async function updateTicketStatus(
  id: string,
  input: UpdateTicketStatusInput
): Promise<ActionResult<TicketWithRelations>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const validated = updateTicketStatusSchema.safeParse(input);

  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues.map((e) => e.message).join(", "),
    };
  }

  const existingTicket = await ticketRepository.findById(id);

  if (!existingTicket) {
    return { success: false, error: "Ticket not found" };
  }


  const userRole = user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE";
  if (!canChangeStatus(userRole, user.id, existingTicket)) {
    return { success: false, error: "You do not have permission to change ticket status" };
  }


  try {
    const ticket = await ticketRepository.updateStatus(id, validated.data.status);

    return { success: true, data: ticket };
  } catch (error) {
    console.error("Failed to update ticket status:", error);
    return { success: false, error: "Failed to update ticket status" };
  }
}


export async function assignToSelf(
  ticketId: string
): Promise<ActionResult<TicketWithRelations>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const userRole = user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE";


  if (userRole !== "IT_STAFF") {
    return { success: false, error: "Only IT Staff can assign tickets to themselves" };
  }

  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) {
    return { success: false, error: "Ticket not found" };
  }


  if (ticket.assignedTo !== null) {
    return { success: false, error: "Ticket is already assigned to another staff" };
  }

  try {
    const updatedTicket = await ticketRepository.update(ticketId, {
      assignedToId: user.id,
    });
    return { success: true, data: updatedTicket };
  } catch (error) {
    console.error("Failed to assign ticket:", error);
    return { success: false, error: "Failed to assign ticket" };
  }
}

export async function unassignSelf(
  ticketId: string
): Promise<ActionResult<TicketWithRelations>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const userRole = user.role as "ADMIN" | "IT_STAFF" | "EMPLOYEE";


  if (userRole !== "IT_STAFF") {
    return { success: false, error: "Only IT Staff can unassign tickets" };
  }

  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) {
    return { success: false, error: "Ticket not found" };
  }


  if (ticket.assignedTo?.id !== user.id) {
    return { success: false, error: "You can only unassign tickets assigned to you" };
  }

  try {
    const updatedTicket = await ticketRepository.update(ticketId, {
      assignedToId: null,
    });
    return { success: true, data: updatedTicket };
  } catch (error) {
    console.error("Failed to unassign ticket:", error);
    return { success: false, error: "Failed to unassign ticket" };
  }
}

export async function deleteTicket(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      error: "Unauthorized",
    };
  }

  try {
    const ticket = await ticketRepository.findById(id);

    if (!ticket) {
      return {
        success: false,
        error: "Ticket not found",
      };
    }

    const isAdmin = user.role === "ADMIN";

    const isOwner =
      user.role === "EMPLOYEE" &&
      ticket.createdBy.id === user.id;

    const isOpen = ticket.status === "OPEN";

    const canDelete =
      isAdmin ||
      (isOwner && isOpen);

    if (!canDelete) {
      return {
        success: false,
        error: "You do not have permission to delete this ticket",
      };
    }

    await ticketRepository.delete(id);

    return {
      success: true,
      data: { id },
    };
  } catch (error) {
    console.error("Failed to delete ticket:", error);

    return {
      success: false,
      error: "Failed to delete ticket",
    };
  }
}

