import { redirect } from "next/navigation";
import { authConfig } from "@/lib/modules/auth/auth.config";
import { getServerSession } from "next-auth";

export default async function HomePage() {
  const session = await getServerSession(authConfig);

  if (!session) {
    redirect("/login");
  }

  redirect("/dashboard");
}
