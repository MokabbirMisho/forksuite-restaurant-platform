import bcrypt from "bcryptjs";

import { AdminSessionModel } from "../models/AdminSession";
import { AdminUserModel } from "../models/AdminUser";
import { createAdminSessionToken, hashAdminSessionToken } from "../security/admin-session";

const SHORT_SESSION_SECONDS = 12 * 60 * 60;
const REMEMBERED_SESSION_SECONDS = 30 * 24 * 60 * 60;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("forksuite-invalid-password", 12);

export type PublicAdminUser = {
  id: string;
  email: string;
  displayName: string;
  role: "owner";
  restaurantId: string | null;
};

function toPublicAdminUser(user: {
  _id: { toString(): string };
  email: string;
  displayName: string;
  role: "owner";
  restaurantId?: { toString(): string } | null;
}): PublicAdminUser {
  return {
    id: user._id.toString(),
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    restaurantId: user.restaurantId?.toString() ?? null,
  };
}

export async function createAdminLogin(email: string, password: string, remember: boolean) {
  const user = await AdminUserModel.findOne({ email, isActive: true }).select("+passwordHash");
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);

  if (!user || !passwordMatches) return null;

  const token = createAdminSessionToken();
  const maxAgeSeconds = remember ? REMEMBERED_SESSION_SECONDS : SHORT_SESSION_SECONDS;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + maxAgeSeconds * 1000);

  await Promise.all([
    AdminSessionModel.create({
      userId: user._id,
      tokenHash: hashAdminSessionToken(token),
      expiresAt,
      lastSeenAt: now,
    }),
    AdminUserModel.updateOne({ _id: user._id }, { $set: { lastLoginAt: now } }),
  ]);

  return { token, maxAgeSeconds, user: toPublicAdminUser(user) };
}

export async function getAdminBySessionToken(token: string) {
  const tokenHash = hashAdminSessionToken(token);
  const session = await AdminSessionModel.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  });
  if (!session) return null;

  const user = await AdminUserModel.findOne({ _id: session.userId, isActive: true });
  if (!user) {
    await AdminSessionModel.deleteOne({ _id: session._id });
    return null;
  }

  session.lastSeenAt = new Date();
  await session.save();
  return toPublicAdminUser(user);
}

export async function deleteAdminSession(token: string) {
  await AdminSessionModel.deleteOne({ tokenHash: hashAdminSessionToken(token) });
}
