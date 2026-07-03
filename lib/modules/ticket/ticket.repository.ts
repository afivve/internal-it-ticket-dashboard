import { prisma } from "@/lib/db/prisma";
import { TicketPriority, TicketStatus } from "@/generated/prisma/enums";
import { ticketRelations, TicketSearchParams, TicketWithRelations } from "../../../types/ticket.dto";
import { Prisma } from "@/generated/prisma/client";


export type ViewerContext = {
  viewerId: string;
  viewerRole: "ADMIN" | "IT_STAFF" | "EMPLOYEE";
};

export class TicketRepository {
  private async buildNumberMap(): Promise<Map<string, number>> {
    const ids = await prisma.ticket.findMany({
      select: { id: true },
      orderBy: { createdAt: "asc" },
    });
    const map = new Map<string, number>();
    ids.forEach(({ id }, index) => map.set(id, index + 1));
    return map;
  }

  async findMany(
    params?: TicketSearchParams & ViewerContext
  ): Promise<TicketWithRelations[]> {
    const where: Prisma.TicketWhereInput = {};

    if (params?.viewerRole === "EMPLOYEE") {

      where.createdById = params.viewerId;
    }

    if (params?.search && params.search.trim()) {
      const searchTerm = params.search.trim();
      where.OR = [
        { title: { contains: searchTerm, mode: "insensitive" } },
        { category: { contains: searchTerm, mode: "insensitive" } },
        { assignedTo: { name: { contains: searchTerm, mode: "insensitive" } } },
      ];
    }

    if (params?.status) {
      where.status = params.status;
    }

    if (params?.priority) {
      where.priority = params.priority;
    }

    const sortBy = params?.sortBy || "createdAt";
    const sortOrder = params?.sortOrder || "desc";

    const [tickets, numberMap] = await Promise.all([
      prisma.ticket.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        include: ticketRelations,
      }),
      this.buildNumberMap(),
    ]);

    return tickets.map((t) => ({ ...t, ticketNumber: numberMap.get(t.id) ?? 0 }));
  }

  async findAll(params?: TicketSearchParams): Promise<TicketWithRelations[]> {
    const where: Prisma.TicketWhereInput = {};

    if (params?.search && params.search.trim()) {
      const searchTerm = params.search.trim();
      where.OR = [
        { title: { contains: searchTerm, mode: "insensitive" } },
        { category: { contains: searchTerm, mode: "insensitive" } },
        { assignedTo: { name: { contains: searchTerm, mode: "insensitive" } } },
      ];
    }

    if (params?.status) {
      where.status = params.status;
    }

    if (params?.priority) {
      where.priority = params.priority;
    }

    const sortBy = params?.sortBy || "createdAt";
    const sortOrder = params?.sortOrder || "desc";

    const [tickets, numberMap] = await Promise.all([
      prisma.ticket.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        include: ticketRelations,
      }),
      this.buildNumberMap(),
    ]);

    return tickets.map((t) => ({ ...t, ticketNumber: numberMap.get(t.id) ?? 0 }));
  }

  async findById(id: string): Promise<TicketWithRelations | null> {
    const [ticket, numberMap] = await Promise.all([
      prisma.ticket.findUnique({ where: { id }, include: ticketRelations }),
      this.buildNumberMap(),
    ]);
    if (!ticket) return null;
    return { ...ticket, ticketNumber: numberMap.get(ticket.id) ?? 0 };
  }

  async create(data: {
    title: string;
    category: string;
    priority: TicketPriority;
    notes?: string | null;
    createdById: string;
    assignedToId?: string | null;
  }): Promise<TicketWithRelations> {
    const ticket = await prisma.ticket.create({
      data: {
        title: data.title,
        category: data.category,
        priority: data.priority,
        status: TicketStatus.OPEN,
        notes: data.notes || null,
        createdById: data.createdById,
        assignedToId: data.assignedToId || null,
      },
      include: ticketRelations,
    });
    const numberMap = await this.buildNumberMap();
    return { ...ticket, ticketNumber: numberMap.get(ticket.id) ?? 0 };
  }

  async update(
    id: string,
    data: {
      title?: string;
      category?: string;
      priority?: TicketPriority;
      notes?: string | null;
      assignedToId?: string | null;
    }
  ): Promise<TicketWithRelations> {
    const ticket = await prisma.ticket.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.assignedToId !== undefined && { assignedToId: data.assignedToId }),
      },
      include: ticketRelations,
    });
    const numberMap = await this.buildNumberMap();
    return { ...ticket, ticketNumber: numberMap.get(ticket.id) ?? 0 };
  }

  async updateStatus(id: string, status: TicketStatus): Promise<TicketWithRelations> {
    const ticket = await prisma.ticket.update({
      where: { id },
      data: { status },
      include: ticketRelations,
    });
    const numberMap = await this.buildNumberMap();
    return { ...ticket, ticketNumber: numberMap.get(ticket.id) ?? 0 };
  }

  async delete(id: string): Promise<void> {
    await prisma.ticket.delete({ where: { id } });
  }

  async exists(id: string): Promise<boolean> {
    const count = await prisma.ticket.count({ where: { id } });
    return count > 0;
  }



  async getGlobalStats(): Promise<{
    totalTickets: number;
    openTickets: number;
    inProgressTickets: number;
    highPriorityTickets: number;
  }> {
    const [totalTickets, openTickets, inProgressTickets, highPriorityTickets] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.count({ where: { status: TicketStatus.OPEN } }),
      prisma.ticket.count({ where: { status: TicketStatus.IN_PROGRESS } }),
      prisma.ticket.count({ where: { priority: TicketPriority.HIGH } }),
    ]);
    return { totalTickets, openTickets, inProgressTickets, highPriorityTickets };
  }

  async getStats(params?: ViewerContext): Promise<{
    totalTickets: number;
    openTickets: number;
    inProgressTickets: number;
    highPriorityTickets: number;
  }> {
    const baseWhere: Prisma.TicketWhereInput = {};

    switch (params?.viewerRole) {
      case "EMPLOYEE":
        baseWhere.createdById = params.viewerId;
        break;

      case "IT_STAFF":
        baseWhere.assignedToId = params.viewerId;
        break;

      case "ADMIN":
      default:
        break;
    }

    const [totalTickets, openTickets, inProgressTickets, highPriorityTickets] = await Promise.all([
      prisma.ticket.count({ where: baseWhere }),
      prisma.ticket.count({ where: { ...baseWhere, status: TicketStatus.OPEN } }),
      prisma.ticket.count({ where: { ...baseWhere, status: TicketStatus.IN_PROGRESS } }),
      prisma.ticket.count({ where: { ...baseWhere, priority: TicketPriority.HIGH } }),
    ]);

    return {
      totalTickets,
      openTickets,
      inProgressTickets,
      highPriorityTickets,
    };
  }

  async getRoleSpecificStats(params: ViewerContext): Promise<{
    assignedToMe?: number;
    myOpenTickets?: number;
    myResolvedTickets?: number;
    inProgressAssigned?: number;
    resolvedAssigned?: number;
    highPriorityAssigned?: number;
    highPriorityMyTickets?: number;
  }> {
    if (params.viewerRole === "IT_STAFF") {
      const [assignedToMe, inProgressAssigned, resolvedAssigned, highPriorityAssigned] = await Promise.all([
        prisma.ticket.count({ where: { assignedToId: params.viewerId } }),
        prisma.ticket.count({ where: { assignedToId: params.viewerId, status: TicketStatus.IN_PROGRESS } }),
        prisma.ticket.count({ where: { assignedToId: params.viewerId, status: TicketStatus.RESOLVED } }),
        prisma.ticket.count({ where: { assignedToId: params.viewerId, priority: TicketPriority.HIGH } }),
      ]);
      return { assignedToMe, inProgressAssigned, resolvedAssigned, highPriorityAssigned };
    }

    if (params.viewerRole === "EMPLOYEE") {
      const [myOpenTickets, myResolvedTickets, highPriorityMyTickets] = await Promise.all([
        prisma.ticket.count({ where: { createdById: params.viewerId, status: TicketStatus.OPEN } }),
        prisma.ticket.count({ where: { createdById: params.viewerId, status: TicketStatus.RESOLVED } }),
        prisma.ticket.count({ where: { createdById: params.viewerId, priority: TicketPriority.HIGH } }),
      ]);
      return { myOpenTickets, myResolvedTickets, highPriorityMyTickets };
    }

    return {};
  }
}

export const ticketRepository = new TicketRepository();
