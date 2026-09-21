"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const url = new URL(window.location.href);
    const sensitiveFields = ["email", "password", "remember"];
    const hasSensitiveQuery = sensitiveFields.some((field) => url.searchParams.has(field));

    if (hasSensitiveQuery) {
      sensitiveFields.forEach((field) => url.searchParams.delete(field));
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    }
  }, []);

  return (
    <form
      action="/api/auth/login"
      className="admin-login-form"
      method="post"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        const formData = new FormData(event.currentTarget);
        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              email: formData.get("email"),
              password: formData.get("password"),
              remember: formData.get("remember") === "on",
            }),
          });
          if (!response.ok) {
            const payload = (await response.json().catch(() => null)) as
              | { error?: { message?: string } }
              | null;
            setError(payload?.error?.message ?? "Unable to sign in. Please try again.");
            return;
          }
          router.replace("/");
          router.refresh();
        } catch {
          setError("The admin service is unavailable. Please try again.");
        } finally {
          setSubmitting(false);
        }
      }}
    >
      <label htmlFor="admin-email">Email address</label>
      <input autoComplete="email" id="admin-email" name="email" required type="email" />
      <div className="admin-password-label">
        <label htmlFor="admin-password">Password</label>
        <button type="button">Forgot password?</button>
      </div>
      <input autoComplete="current-password" id="admin-password" name="password" required type="password" />
      <label className="admin-remember-row">
        <input defaultChecked name="remember" type="checkbox" />
        <span>Remember me</span>
      </label>
      <button className="admin-login-submit" disabled={submitting} type="submit">
        {submitting ? "Signing in…" : "Sign in"}
      </button>
      {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
      <p className="admin-preview-note">Secure access for the restaurant owner.</p>
    </form>
  );
}
