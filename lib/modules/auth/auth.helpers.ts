import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "./auth.config";
import type { Session } from "next-auth";
import { UserRole, TicketStatus } from "@/generated/prisma/enums";

export type UserRoleType = "ADMIN" | "IT_STAFF" | "EMPLOYEE";

export interface TicketContext {
  createdBy: { id: string };
  assignedTo: { id: string } | null;
  status: TicketStatus;
}

export function canCreateTicket(role: UserRoleType): boolean {
  return role === UserRole.EMPLOYEE;
}

export function canViewTicket(
  role: UserRoleType,
  _userId: string,
  _ticket: TicketContext
): boolean {

  if (role === UserRole.ADMIN) {
    return true;
  }

  if (role === UserRole.IT_STAFF || role === UserRole.EMPLOYEE) {
    return true;
  }

  return false;
}

export function canEditTicket(
  role: UserRoleType,
  userId: string,
  ticket: TicketContext
): boolean {
  if (role === UserRole.EMPLOYEE) {
    return ticket.createdBy.id === userId && ticket.status === TicketStatus.OPEN;
  }
  return false;
}

export function canDeleteTicket(role: UserRoleType): boolean {
  return role === UserRole.ADMIN;
}

export function canAssignTicket(
  role: UserRoleType,
  _userId: string,
  _ticket?: TicketContext
): boolean {
  return role === UserRole.ADMIN;
}

export function canChangeStatus(
  role: UserRoleType,
  userId: string,
  ticket?: TicketContext
): boolean {
  if (role === UserRole.ADMIN) {
    return true;
  }
  if (role === UserRole.IT_STAFF) {
    return ticket?.assignedTo?.id === userId;
  }
  return false;
}




export async function getCurrentUser(): Promise<Session["user"] | null> {
  const session = await getServerSession(authConfig);
  return session?.user ?? null;
}

export async function requireAuth(): Promise<Session> {
  const session = await getServerSession(authConfig);

  if (!session?.user) {
    redirect("/login");
  }

  return session;
}

export async function requireRole(allowedRoles: string[]): Promise<Session> {
  const session = await requireAuth();

  if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
    redirect("/dashboard");
  }

  return session;
}

export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

export async function isITStaff(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "IT_STAFF";
}
