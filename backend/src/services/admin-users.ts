import { HttpError } from "../errors/http-error";
import { AdminSessionModel } from "../models/AdminSession";
import { AdminUserModel } from "../models/AdminUser";

type StatusTarget = {
  id: string;
  isActive: boolean;
  isPrimaryOwner: boolean;
};

export function assertAdminStatusChangeAllowed(
  actorId: string,
  target: StatusTarget,
  nextIsActive: boolean,
  activePrimaryOwners: number,
) {
  if (!nextIsActive && actorId === target.id) {
    throw new HttpError(409, "SELF_DEACTIVATION_BLOCKED", "You cannot deactivate your own account.");
  }
  if (!nextIsActive && target.isPrimaryOwner && activePrimaryOwners <= 1) {
    throw new HttpError(409, "LAST_PRIMARY_OWNER", "The last active Primary Owner cannot be deactivated.");
  }
}

async function ensurePrimaryOwner() {
  const existing = await AdminUserModel.exists({ isPrimaryOwner: true });
  if (existing) return;
  await AdminUserModel.findOneAndUpdate(
    { isActive: true },
    { $set: { isPrimaryOwner: true } },
    { sort: { createdAt: 1 } },
  );
}

export async function listAdminUsers(currentUserId: string) {
  await ensurePrimaryOwner();
  const users = await AdminUserModel.find()
    .sort({ isPrimaryOwner: -1, createdAt: 1 })
    .lean();
  const now = new Date();
  const items = await Promise.all(users.map(async (user) => ({
    id: user._id.toString(),
    displayName: user.displayName,
    email: user.email,
    role: "owner" as const,
    isPrimaryOwner: user.isPrimaryOwner ?? false,
    isActive: user.isActive,
    invitationStatus: user.invitationStatus ?? "accepted",
    mfaEnabled: user.mfaEnabled ?? false,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    activeSessions: await AdminSessionModel.countDocuments({ userId: user._id, expiresAt: { $gt: now } }),
  })));
  return { users: items, currentUserId };
}

export async function updateAdminUserStatus(
  actorId: string,
  targetId: string,
  nextIsActive: boolean,
) {
  await ensurePrimaryOwner();
  const target = await AdminUserModel.findById(targetId);
  if (!target) throw new HttpError(404, "ADMIN_USER_NOT_FOUND", "Administrator not found.");

  const activePrimaryOwners = await AdminUserModel.countDocuments({
    isPrimaryOwner: true,
    isActive: true,
  });
  assertAdminStatusChangeAllowed(actorId, {
    id: target._id.toString(),
    isActive: target.isActive,
    isPrimaryOwner: target.isPrimaryOwner ?? false,
  }, nextIsActive, activePrimaryOwners);

  target.isActive = nextIsActive;
  await target.save();
  if (!nextIsActive) await AdminSessionModel.deleteMany({ userId: target._id });
  return listAdminUsers(actorId);
}

export async function revokeAdminUserSessions(actorId: string, targetId: string) {
  const target = await AdminUserModel.findById(targetId);
  if (!target) throw new HttpError(404, "ADMIN_USER_NOT_FOUND", "Administrator not found.");
  const result = await AdminSessionModel.deleteMany({ userId: target._id });
  return { revokedSessions: result.deletedCount, signedOutCurrentUser: actorId === targetId };
}
