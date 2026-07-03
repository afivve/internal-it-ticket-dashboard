import NextAuth, { NextAuthOptions } from "next-auth";
import { authConfig } from "./auth.config";
import { userRepository, UserRepository } from "../user/user.repository";
import {
  getCurrentUser,
  requireAuth,
  requireRole,
  isAdmin,
  isITStaff,
  canCreateTicket,
  canViewTicket,
  canEditTicket,
  canDeleteTicket,
  canAssignTicket,
  canChangeStatus,
  type TicketContext,
} from "./auth.helpers";

const nextAuthInstance = NextAuth(authConfig);

export const authOptions: NextAuthOptions = authConfig;

export const { handlers, auth, signIn, signOut } = nextAuthInstance;

export {
  authConfig,
  userRepository,
  UserRepository,
  getCurrentUser,
  requireAuth,
  requireRole,
  isAdmin,
  isITStaff,
  canCreateTicket,
  canViewTicket,
  canEditTicket,
  canDeleteTicket,
  canAssignTicket,
  canChangeStatus,
  TicketContext,
};
