import bcrypt from "bcryptjs";
import { AdminUserModel } from "../models/AdminUser";
import { RestaurantModel } from "../models/Restaurant";

export async function createRestaurantAdmin(input: { restaurantId: string; email: string; displayName: string; password: string }) {
  const restaurant = await RestaurantModel.findById(input.restaurantId).select("_id");
  if (!restaurant) return null;
  const user = await AdminUserModel.findOneAndUpdate({ email: input.email }, { $set: { restaurantId: restaurant._id, email: input.email, displayName: input.displayName, passwordHash: await bcrypt.hash(input.password, 12), role: "owner", isPrimaryOwner: false, isActive: true, invitationStatus: "accepted" }, $setOnInsert: { mfaEnabled: false } }, { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true });
  return { id: user._id.toString(), email: user.email, displayName: user.displayName, restaurantId: restaurant._id.toString() };
}

export async function listRestaurantAdmins(restaurantId?: string) {
  const users = await AdminUserModel.find(restaurantId ? { restaurantId } : {}).sort({ createdAt: 1 }).lean();
  return users.map((user) => ({ id: user._id.toString(), restaurantId: user.restaurantId?.toString() ?? null, email: user.email, displayName: user.displayName, isActive: user.isActive, lastLoginAt: user.lastLoginAt?.toISOString() ?? null }));
}

export async function updateRestaurantAdminStatus(id: string, isActive: boolean) {
  const user = await AdminUserModel.findByIdAndUpdate(id, { $set: { isActive } }, { new: true, runValidators: true });
  return user ? { id: user._id.toString(), email: user.email, displayName: user.displayName, isActive: user.isActive } : null;
}
