import { UserRole, Department } from "@/generated/prisma/enums";

export interface UserWithRole {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    department: Department | null;
    createdAt: Date;
    updatedAt: Date;
}