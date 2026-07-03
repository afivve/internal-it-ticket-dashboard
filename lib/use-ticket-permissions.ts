"use client";

import { useSession } from "next-auth/react";
import type { TicketWithRelations } from "@/types/ticket.dto";

export type UserRole = "ADMIN" | "IT_STAFF" | "EMPLOYEE";

export interface TicketPermissions {
    userId?: string;
    userRole?: UserRole;
    canDelete: boolean;
    canSelectAssignee: boolean;
    canChangeStatus: boolean;
    canSelfAssign: boolean;
    canEditTicket: (ticket: TicketWithRelations) => boolean;
}

export function useTicketPermissions(roleOverride?: UserRole): TicketPermissions {
    const { data: session } = useSession();
    const userRole = roleOverride ?? (session?.user?.role as UserRole | undefined);
    const userId = session?.user?.id;

    const canEditTicket = (ticket: TicketWithRelations) => {
        if (userRole === "ADMIN") return true;
        if (
            userRole === "EMPLOYEE" &&
            ticket.createdBy.id === userId &&
            ticket.status === "OPEN"
        ) {
            return true;
        }
        return false;
    };

    return {
        userId,
        userRole,
        canDelete: userRole === "ADMIN",
        canSelectAssignee: userRole === "ADMIN" || userRole === "IT_STAFF",
        canChangeStatus: userRole === "ADMIN" || userRole === "IT_STAFF",
        canSelfAssign: userRole === "IT_STAFF",
        canEditTicket,
    };
}