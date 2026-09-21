import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAdminSession } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Staff Login — ForkSuite",
  description: "Sign in to the ForkSuite restaurant management dashboard.",
};

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/");
  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand">
          <span className="fork-mark" aria-hidden="true"><span className="fork-glyph" /></span>
          <div><strong>ForkSuite</strong><span>Restaurant Admin</span></div>
        </div>
        <div className="admin-login-heading">
          <h1>Welcome back</h1>
          <p>Sign in to manage your restaurant.</p>
        </div>
        <AdminLoginForm />
      </section>
    </main>
  );
}
