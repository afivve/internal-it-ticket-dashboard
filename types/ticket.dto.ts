import { TicketPriority, TicketStatus } from "@/generated/prisma/enums";

export type DashboardStats = {
    totalTickets: number;
    openTickets: number;
    inProgressTickets: number;
    highPriorityTickets: number;
};

export type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

export const ticketRelations = {
    assignedTo: {
        select: {
            id: true,
            name: true,
            email: true,
        },
    },
    createdBy: {
        select: {
            id: true,
            name: true,
            email: true,
            department: true,
        },
    },
} as const;

export type TicketSortBy = "createdAt" | "priority" | "status";
export type TicketSortOrder = "asc" | "desc";

export interface TicketSearchParams {
    search?: string;
    status?: TicketStatus | "";
    priority?: TicketPriority | "";
    sortBy?: TicketSortBy;
    sortOrder?: TicketSortOrder;
}

export interface TicketWithRelations {
    id: string;
    ticketNumber: number;
    title: string;
    category: string;
    priority: TicketPriority;
    status: TicketStatus;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    assignedTo: {
        id: string;
        name: string;
        email: string;
    } | null;
    createdBy: {
        id: string;
        name: string;
        email: string;
        department?: string | null;
    };
}