import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/modules/auth/auth.config";
import { TicketIcon } from "lucide-react";
import { SignOutButton } from "../../components/dashboard/signout-button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const roleLabels: Record<string, string> = {
  ADMIN: "Admin",
  IT_STAFF: "IT Staff",
  EMPLOYEE: "Employee",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authConfig);

  if (!session) {
    redirect("/login");
  }

  const roleLabel = roleLabels[session.user.role] || session.user.role;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
              <TicketIcon className="text-primary-foreground h-4 w-4" />
            </div>
            <span className="hidden font-semibold text-gray-900 sm:inline">
              IT Ticket System
            </span>
            <span className="font-semibold text-gray-900 sm:hidden">
              IT Tickets
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight font-medium text-gray-900">
                {session.user.name}
              </p>
              <p className="text-muted-foreground text-xs leading-tight">
                {roleLabel}
                {session.user.department ? ` · ${session.user.department}` : ""}
              </p>
            </div>
            <Avatar size="sm">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                {getInitials(session.user.name)}
              </AvatarFallback>
            </Avatar>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        {children}
      </main>
    </div>
  );
}
