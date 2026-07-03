"use client";

import { AlertCircle } from "lucide-react";

interface TicketListErrorProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Shared error state for the ticket list. Kept monochrome to match the
 * rest of the dashboard — the previous inline version in each container
 * used a red-100/red-600 alert icon, which was the only saturated color
 * anywhere in the UI outside priority/status badges.
 */
export function TicketListError({ message, onRetry }: TicketListErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white px-6 py-16 text-center">
      <div className="mb-4 rounded-full border border-gray-200 p-3">
        <AlertCircle className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
      </div>
      <h3 className="text-sm font-medium text-gray-900">
        Couldn&apos;t load tickets
      </h3>
      <p className="mt-1 max-w-sm text-sm text-gray-400">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          Try again
        </button>
      )}
    </div>
  );
}
