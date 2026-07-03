"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "./priority-badge";
import { StatusUpdateDialog } from "./status-update-dialog";
import { EditTicketDialog } from "./edit-ticket-dialog";
import { DeleteTicketDialog } from "./delete-ticket-dialog";
import { AssignTicketDialog } from "./assign-ticket-dialog";
import { format } from "date-fns";
import {
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  MoreVertical,
  Ticket as TicketIcon,
  UserRoundCog,
  UserPlus,
} from "lucide-react";
import type { SortState } from "./sort-selector";
import { TicketWithRelations } from "@/types/ticket.dto";
import { cn } from "@/lib/utils/utils";
import { TicketNotesIndicator } from "./ticket-notes-indicator";

interface TicketListProps {
  tickets: TicketWithRelations[];
  onTicketUpdated: () => void;
  onTicketDeleted: () => void;
  currentSort?: SortState;
  onSortChange?: (sort: SortState) => void;
  canEdit?: (ticket: TicketWithRelations) => boolean;
  canDelete?: (ticket: TicketWithRelations) => boolean;
  canAssign?: boolean;
  canChangeStatus?: (ticket: TicketWithRelations) => boolean;
  currentUserId?: string;
}

function SortableHeader({
  label,
  sortKey,
  currentSort,
  onSortChange,
}: {
  label: string;
  sortKey: "createdAt" | "priority" | "status";
  currentSort: SortState;
  onSortChange: (sort: SortState) => void;
}) {
  const isActive = currentSort.sortBy === sortKey;
  const Icon = isActive
    ? currentSort.sortOrder === "asc"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;

  return (
    <TableHead
      className="hover:text-foreground/80 cursor-pointer transition-colors select-none"
      onClick={() =>
        onSortChange({
          sortBy: sortKey,
          sortOrder: isActive
            ? currentSort.sortOrder === "asc"
              ? "desc"
              : "asc"
            : "desc",
        })
      }
    >
      <div className="flex items-center gap-1">
        {label}
        <Icon className={cn("h-3.5 w-3.5", !isActive && "opacity-40")} />
      </div>
    </TableHead>
  );
}

function UserAvatar({ name, userId }: { name: string; userId: string }) {
  return (
    <img
      src={`https://i.pravatar.cc/150?u=${userId}`}
      alt={name}
      className="h-7 w-7 rounded-full object-cover"
      loading="lazy"
    />
  );
}

function TicketActions({
  ticket,
  canEditTicket,
  canDelete,
  canAssign,
  onTicketUpdated,
  onTicketDeleted,
}: {
  ticket: TicketWithRelations;
  canEditTicket: boolean;
  canDelete: boolean;
  canAssign: boolean;
  onTicketUpdated: () => void;
  onTicketDeleted: () => void;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const hasMenu = canEditTicket || canDelete;

  return (
    <div className="flex items-center justify-end gap-1">
      {canAssign && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAssignOpen(true)}
            className="text-muted-foreground hover:text-foreground h-7 gap-1.5 px-2 text-xs"
          >
            {ticket.assignedTo ? (
              <>
                <UserRoundCog className="h-3.5 w-3.5 text-blue-600" />
                Reassign
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5 text-emerald-600" />
                Assign
              </>
            )}
          </Button>
          <AssignTicketDialog
            ticket={ticket}
            onSuccess={onTicketUpdated}
            open={assignOpen}
            onOpenChange={setAssignOpen}
            hideTrigger
          />
        </>
      )}

      {hasMenu && (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="More actions"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {canEditTicket && (
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  Edit ticket
                </DropdownMenuItem>
              )}
              {canDelete && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete ticket
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {canEditTicket && (
            <EditTicketDialog
              ticket={ticket}
              canSelectAssignee={false}
              onSuccess={() => {
                setEditOpen(false);
                onTicketUpdated();
              }}
              open={editOpen}
              onOpenChange={setEditOpen}
              hideTrigger
            />
          )}
          {canDelete && (
            <DeleteTicketDialog
              ticket={ticket}
              onSuccess={() => {
                setDeleteOpen(false);
                onTicketDeleted();
              }}
              open={deleteOpen}
              onOpenChange={setDeleteOpen}
              hideTrigger
            />
          )}
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white py-16 text-center">
      <div className="mb-4 rounded-full bg-gray-100 p-4">
        <TicketIcon className="h-6 w-6 text-gray-400" />
      </div>
      <h3 className="mb-1 text-base font-semibold text-gray-900">
        No tickets found
      </h3>
      <p className="text-muted-foreground text-sm">
        Try adjusting your filters, or create a new ticket to get started.
      </p>
    </div>
  );
}

export function TicketList({
  tickets,
  onTicketUpdated,
  onTicketDeleted,
  currentSort,
  onSortChange,
  canEdit,
  canDelete,
  canAssign = false,
  canChangeStatus,
}: TicketListProps) {
  const hasSorting = currentSort && onSortChange;
  const sortState: SortState = currentSort || {
    sortBy: "createdAt",
    sortOrder: "desc",
  };
  const handleSort = onSortChange || (() => {});

  if (tickets.length === 0) return <EmptyState />;

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-muted-foreground w-12">ID</TableHead>

              {hasSorting ? (
                <SortableHeader
                  label="Priority"
                  sortKey="priority"
                  currentSort={sortState}
                  onSortChange={handleSort}
                />
              ) : (
                <TableHead>Priority</TableHead>
              )}
              {hasSorting ? (
                <SortableHeader
                  label="Status"
                  sortKey="status"
                  currentSort={sortState}
                  onSortChange={handleSort}
                />
              ) : (
                <TableHead>Status</TableHead>
              )}
              <TableHead>Issue Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Created By</TableHead>
              {hasSorting ? (
                <SortableHeader
                  label="Created"
                  sortKey="createdAt"
                  currentSort={sortState}
                  onSortChange={handleSort}
                />
              ) : (
                <TableHead>Created</TableHead>
              )}
              <TableHead>Assigned</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.map((ticket) => {
              const canEditTicket = canEdit ? canEdit(ticket) : false;
              const canDeleteTicket = canDelete ? canDelete(ticket) : false;
              return (
                <TableRow
                  key={ticket.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <TableCell className="text-muted-foreground w-12 font-mono text-sm">
                    #{ticket.ticketNumber}
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={ticket.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusUpdateDialog
                      ticketId={ticket.id}
                      currentStatus={ticket.status}
                      onSuccess={onTicketUpdated}
                      readOnly={!canChangeStatus?.(ticket)}
                    />
                  </TableCell>

                  <TableCell className="max-w-62.5 truncate font-medium text-gray-900">
                    <div className="flex items-center gap-1.5">
                      <span className="line-clamp-2" title={ticket.title}>
                        {ticket.title}
                      </span>
                      <TicketNotesIndicator notes={ticket.notes || ""} />
                    </div>
                  </TableCell>

                  <TableCell className="text-muted-foreground max-w-30 truncate text-sm">
                    {ticket.category}
                  </TableCell>

                  <TableCell className="max-w-37.5 truncate text-sm">
                    <div className="flex items-center gap-2">
                      <UserAvatar
                        name={ticket.createdBy.name}
                        userId={ticket.createdBy.id}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-gray-900">
                          {ticket.createdBy.name}
                        </div>
                        <div className="text-muted-foreground truncate text-xs">
                          {ticket.createdBy.department}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                    {format(ticket.createdAt, "MMM d, yyyy HH:mm")}
                  </TableCell>
                  <TableCell className="max-w-37.5 truncate text-sm">
                    {ticket.assignedTo ? (
                      <div className="flex items-center gap-2">
                        <UserAvatar
                          name={ticket.assignedTo.name}
                          userId={ticket.assignedTo.id}
                        />
                        <span className="truncate">
                          {ticket.assignedTo.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <TicketActions
                      ticket={ticket}
                      canEditTicket={canEditTicket}
                      canDelete={canDeleteTicket}
                      canAssign={canAssign}
                      onTicketUpdated={onTicketUpdated}
                      onTicketDeleted={onTicketDeleted}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {tickets.map((ticket) => {
          const canEditTicket = canEdit ? canEdit(ticket) : false;
          const canDeleteTicket = canDelete ? canDelete(ticket) : false;
          return (
            <div
              key={ticket.id}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      className="truncate font-medium text-gray-900"
                      title={ticket.title}
                    >
                      {ticket.title}
                    </p>
                    <TicketNotesIndicator notes={ticket.notes || ""} />
                  </div>
                  <p className="text-muted-foreground truncate text-xs">
                    {ticket.category}
                  </p>
                </div>
                <TicketActions
                  ticket={ticket}
                  canEditTicket={canEditTicket}
                  canDelete={canDeleteTicket}
                  canAssign={canAssign}
                  onTicketUpdated={onTicketUpdated}
                  onTicketDeleted={onTicketDeleted}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <PriorityBadge priority={ticket.priority} />
                <StatusUpdateDialog
                  ticketId={ticket.id}
                  currentStatus={ticket.status}
                  onSuccess={onTicketUpdated}
                  readOnly={!canChangeStatus?.(ticket)}
                />
              </div>

              <dl className="text-muted-foreground mt-3 grid grid-cols-2 gap-y-1.5 border-t border-gray-100 pt-3 text-xs">
                <dt>Created by</dt>
                <dd className="text-right text-gray-700">
                  {ticket.createdBy.name}
                </dd>

                <dt>Created At</dt>
                <dd className="text-right text-gray-700">
                  {format(ticket.createdAt, "MMM d, yyyy HH:mm")}
                </dd>
                <dt>Assigned</dt>
                <dd className="text-right text-gray-700">
                  {ticket.assignedTo ? ticket.assignedTo.name : "-"}
                </dd>
              </dl>
            </div>
          );
        })}
      </div>
    </>
  );
}
