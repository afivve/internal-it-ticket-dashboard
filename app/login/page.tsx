"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Alert, AlertDescription } from "../../components/ui/alert";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import {
  Loader2,
  AlertCircle,
  TicketIcon,
  ChevronRight,
  EyeOff,
  Eye,
} from "lucide-react";
import { cn } from "../../lib/utils/utils";

interface QuickAccount {
  email: string;
  role: "ADMIN" | "IT_STAFF" | "EMPLOYEE";
  name: string;
  department?: string;
}

const QUICK_ACCOUNTS: QuickAccount[] = [
  {
    email: "admin@company.com",
    role: "ADMIN",
    name: "John Administrator",
    department: "IT",
  },
  {
    email: "sarah@company.com",
    role: "IT_STAFF",
    name: "Sarah Support",
    department: "IT",
  },
  {
    email: "mike@company.com",
    role: "IT_STAFF",
    name: "Mike Technician",
    department: "IT",
  },
  {
    email: "emily@company.com",
    role: "IT_STAFF",
    name: "Emily Engineer",
    department: "IT",
  },
  {
    email: "alice@company.com",
    role: "EMPLOYEE",
    name: "Alice HR",
    department: "HR",
  },
  {
    email: "bob@company.com",
    role: "EMPLOYEE",
    name: "Bob Finance",
    department: "Finance",
  },
  {
    email: "carol@company.com",
    role: "EMPLOYEE",
    name: "Carol Marketing",
    department: "Marketing",
  },
];

const roleLabels: Record<string, string> = {
  ADMIN: "Admin",
  IT_STAFF: "IT Staff",
  EMPLOYEE: "Employee",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);
  const [showManualForm, setShowManualForm] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
        setIsLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (account: QuickAccount) => {
    setError(null);
    setLoadingEmail(account.email);

    try {
      const result = await signIn("credentials", {
        email: account.email,
        password: "password123",
        redirect: false,
      });

      if (result?.error) {
        setError(`Failed to login as ${account.name}`);
        setLoadingEmail(null);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError(`Failed to login as ${account.name}`);
      setLoadingEmail(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive" className="animate-in fade-in-0">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base normal-case">Quick login</CardTitle>
          <CardDescription>
            Demo accounts · password: password123
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-gray-100 rounded-md border border-gray-200">
            {QUICK_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => handleQuickLogin(account)}
                disabled={loadingEmail !== null}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors first:rounded-t-md last:rounded-b-md hover:bg-gray-50 disabled:opacity-50"
              >
                <Avatar className="h-7 w-7">
                  <AvatarImage
                    src={`https://i.pravatar.cc/150?u=${account.email}`}
                    alt={account.name}
                  />
                  <AvatarFallback className="bg-gray-100 text-xs font-semibold text-gray-600">
                    {getInitials(account.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-gray-900">
                    {account.name}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {roleLabels[account.role]}
                    {account.department ? ` · ${account.department}` : ""}
                    {account.email ? ` · ${account.email}` : ""}
                  </span>
                </span>
                {loadingEmail === account.email ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gray-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-300" />
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {!showManualForm ? (
        <button
          type="button"
          onClick={() => setShowManualForm(true)}
          className="text-muted-foreground hover:text-foreground w-full text-center text-sm underline underline-offset-4"
        >
          Sign in manually instead
        </button>
      ) : (
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base normal-case">Sign in</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700"
                >
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="current-password"
                    className="pr-10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex items-center px-3 transition-colors"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div
      className={cn(
        "flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8",
      )}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="bg-primary flex h-10 w-10 items-center justify-center rounded-xl">
            <TicketIcon className="text-primary-foreground h-5 w-5" />
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">IT Ticket System</p>
            <p className="text-muted-foreground text-sm">
              Internal IT support dashboard
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-lg bg-gray-200" />
          }
        >
          <LoginForm />
        </Suspense>

        <p className="text-muted-foreground mt-6 text-center text-sm">
          <Link
            href="/documentation"
            className="hover:text-foreground underline underline-offset-4"
          >
            Documentation
          </Link>
        </p>
      </div>
    </div>
  );
}
