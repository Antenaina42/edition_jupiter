import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/connexion?next=/admin");
  }
  if (!isAdminRole(user.roleCode)) {
    redirect("/compte");
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
