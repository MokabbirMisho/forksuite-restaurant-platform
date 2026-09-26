import bcrypt from "bcryptjs";
import { PlatformAdminSessionModel } from "../models/PlatformAdminSession";
import { PlatformAdminUserModel } from "../models/PlatformAdminUser";
import { createPlatformAdminSessionToken, hashPlatformAdminSessionToken } from "../security/platform-admin-session";

const SHORT_SESSION_SECONDS = 12 * 60 * 60;
const REMEMBERED_SESSION_SECONDS = 30 * 24 * 60 * 60;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("forksuite-invalid-platform-password", 12);

export type PublicPlatformAdmin = { id: string; email: string; displayName: string; role: "super_admin" | "support_admin" };
function toPublic(user: { _id: { toString(): string }; email: string; displayName: string; role: "super_admin" | "support_admin" }): PublicPlatformAdmin {
  return { id: user._id.toString(), email: user.email, displayName: user.displayName, role: user.role };
}
export async function createPlatformAdminLogin(email: string, password: string, remember: boolean) {
  const user = await PlatformAdminUserModel.findOne({ email, isActive: true }).select("+passwordHash");
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  if (!user || !matches) return null;
  const token = createPlatformAdminSessionToken();
  const maxAgeSeconds = remember ? REMEMBERED_SESSION_SECONDS : SHORT_SESSION_SECONDS;
  const now = new Date(); const expiresAt = new Date(now.getTime() + maxAgeSeconds * 1000);
  await Promise.all([
    PlatformAdminSessionModel.create({ userId: user._id, tokenHash: hashPlatformAdminSessionToken(token), expiresAt, lastSeenAt: now }),
    PlatformAdminUserModel.updateOne({ _id: user._id }, { $set: { lastLoginAt: now } }),
  ]);
  return { token, maxAgeSeconds, user: toPublic(user) };
}
export async function getPlatformAdminBySessionToken(token: string) {
  const session = await PlatformAdminSessionModel.findOne({ tokenHash: hashPlatformAdminSessionToken(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await PlatformAdminUserModel.findOne({ _id: session.userId, isActive: true });
  if (!user) { await PlatformAdminSessionModel.deleteOne({ _id: session._id }); return null; }
  session.lastSeenAt = new Date(); await session.save(); return toPublic(user);
}
export async function deletePlatformAdminSession(token: string) { await PlatformAdminSessionModel.deleteOne({ tokenHash: hashPlatformAdminSessionToken(token) }); }
