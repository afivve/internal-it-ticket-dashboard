import { prisma } from "../../db/prisma";
import { UserWithRole } from "../../../types/user.dto";

export class UserRepository {

  async findByEmail(email: string): Promise<UserWithRole | null> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
        department: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }


  async findById(id: string): Promise<UserWithRole | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
        department: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }


  async getPublicProfile(id: string): Promise<Omit<UserWithRole, "passwordHash"> | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }

  async findITStaff(): Promise<{ id: string; name: string; email: string }[]> {
    return prisma.user.findMany({
      where: { role: "IT_STAFF" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    });
  }

  async findUsers(): Promise<{ id: string; name: string; email: string; department: string | null }[]> {
    return prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
      },
      orderBy: {
        name: "asc",
      },
    });
  }
}

export const userRepository = new UserRepository();
