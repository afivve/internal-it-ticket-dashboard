import NextAuth, { NextAuthOptions } from "next-auth";
import { authConfig } from "./auth.config";

export const authOptions: NextAuthOptions = authConfig;

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth(authConfig);
