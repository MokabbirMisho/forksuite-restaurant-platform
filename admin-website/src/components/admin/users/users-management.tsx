"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type AdminUserListItem = {
  id: string;
  displayName: string;
  email: string;
  role: "owner";
  isPrimaryOwner: boolean;
  isActive: boolean;
  invitationStatus: "accepted" | "pending" | "cancelled";
  mfaEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  activeSessions: number;
};

function date(value: string | null) {
  return value ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Never";
}

export function UsersManagement({
  initialUsers,
  initialCurrentUserId,
  initialError = "",
}: {
  initialUsers: AdminUserListItem[];
  initialCurrentUserId: string;
  initialError?: string;
}) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [currentUserId, setCurrentUserId] = useState(initialCurrentUserId);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function readUsers(response: Response) {
    if (response.status === 401) {
      router.replace("/login");
      router.refresh();
      return null;
    }
    const payload = (await response.json()) as {
      users?: AdminUserListItem[];
      currentUserId?: string;
      error?: { message?: string };
    };
    if (!response.ok || !payload.users) throw new Error(payload.error?.message ?? "The administrator action failed.");
    return payload;
  }

  async function refresh() {
    setError(""); setNotice(""); setBusyId("refresh");
    try {
      const payload = await readUsers(await fetch("/api/users", { cache: "no-store" }));
      if (payload) { setUsers(payload.users ?? []); setCurrentUserId(payload.currentUserId ?? currentUserId); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Administrator accounts could not be refreshed."); }
    finally { setBusyId(""); }
  }

  async function changeStatus(user: AdminUserListItem) {
    const action = user.isActive ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} ${user.displayName}?`)) return;
    setError(""); setNotice(""); setBusyId(user.id);
    try {
      const payload = await readUsers(await fetch(`/api/users/${encodeURIComponent(user.id)}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      }));
      if (payload) { setUsers(payload.users ?? []); setNotice(`${user.displayName} is now ${user.isActive ? "inactive" : "active"}.`); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Administrator status could not be changed."); }
    finally { setBusyId(""); }
  }

  async function revokeSessions(user: AdminUserListItem) {
    if (!window.confirm(`Sign ${user.displayName} out of every active session?`)) return;
    setError(""); setNotice(""); setBusyId(user.id);
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(user.id)}/revoke-sessions`, { method: "POST" });
      if (response.status === 401) { router.replace("/login"); router.refresh(); return; }
      const payload = (await response.json()) as { revokedSessions?: number; signedOutCurrentUser?: boolean; error?: { message?: string } };
      if (!response.ok) throw new Error(payload.error?.message ?? "Sessions could not be revoked.");
      if (payload.signedOutCurrentUser) { router.replace("/login"); router.refresh(); return; }
      setUsers((items) => items.map((item) => item.id === user.id ? { ...item, activeSessions: 0 } : item));
      setNotice(`${payload.revokedSessions ?? 0} session(s) revoked for ${user.displayName}.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sessions could not be revoked."); }
    finally { setBusyId(""); }
  }

  const activeUsers = users.filter((user) => user.isActive).length;
  const activeSessions = users.reduce((total, user) => total + user.activeSessions, 0);

  return <div className="admin-users-stack">
    <section className="admin-users-metrics">
      <article><span>Administrators</span><strong>{users.length}</strong><small>Restaurant Owner access</small></article>
      <article><span>Active Accounts</span><strong>{activeUsers}</strong><small>{users.length - activeUsers} inactive</small></article>
      <article><span>Active Sessions</span><strong>{activeSessions}</strong><small>Across all devices</small></article>
      <article><span>MFA Enabled</span><strong>{users.filter((user) => user.mfaEnabled).length}</strong><small>Authenticator setup pending</small></article>
    </section>

    {error ? <p className="admin-content-error" role="alert">{error}</p> : null}
    {notice ? <p className="admin-users-notice" role="status">{notice}</p> : null}

    <section className="admin-card">
      <div className="admin-card-title-row">
        <div><h2>Restaurant Administrators</h2><p>Version 1 administrators use the Restaurant Owner permission set.</p></div>
        <div className="admin-heading-actions">
          <button className="admin-secondary-button" disabled={Boolean(busyId)} onClick={() => void refresh()} type="button">{busyId === "refresh" ? "Refreshing…" : "Refresh"}</button>
          <button className="admin-primary-button" disabled title="Requires transactional email integration" type="button">Invite Owner</button>
        </div>
      </div>
      <div className="admin-users-guidance"><strong>Secure invitation is not connected yet.</strong><span>Email invitations, password recovery and authenticator-app MFA will be enabled only after their providers and audit workflow are configured.</span></div>
      <div className="admin-table-wrap">
        <table className="admin-table admin-users-table">
          <thead><tr><th>Administrator</th><th>Access</th><th>Security</th><th>Last login</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>{users.map((user) => <tr key={user.id}>
            <td><strong>{user.displayName}{user.id === currentUserId ? " (You)" : ""}</strong><small>{user.email}</small></td>
            <td><span className={`admin-status ${user.isActive ? "admin-status-active" : "admin-status-inactive"}`}>{user.isActive ? "Active" : "Inactive"}</span><small>{user.isPrimaryOwner ? "Primary Owner" : "Owner"}</small></td>
            <td><strong>{user.mfaEnabled ? "MFA enabled" : "MFA not enabled"}</strong><small>{user.activeSessions} active session(s)</small></td>
            <td>{date(user.lastLoginAt)}</td><td>{date(user.createdAt)}</td>
            <td><div className="admin-users-actions">
              <button className="admin-secondary-button" disabled={Boolean(busyId) || user.id === currentUserId} onClick={() => void changeStatus(user)} type="button">{user.isActive ? "Deactivate" : "Activate"}</button>
              <button className="admin-secondary-button" disabled={Boolean(busyId) || user.activeSessions === 0} onClick={() => void revokeSessions(user)} type="button">Revoke sessions</button>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  </div>;
}
