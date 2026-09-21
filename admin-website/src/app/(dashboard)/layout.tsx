import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminSession } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Restaurant Admin — ForkSuite",
  description: "Manage orders, menus, customers, content, and restaurant settings.",
};

export default async function AdminDashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getAdminSession();
  if (!user) redirect("/login");
  return <AdminShell user={user}>{children}</AdminShell>;
}
