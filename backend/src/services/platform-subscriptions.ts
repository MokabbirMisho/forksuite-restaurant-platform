import { SubscriptionModel } from "../models/Subscription";

export async function listPlatformSubscriptions() {
  const rows = await SubscriptionModel.find().populate("restaurantId", "name slug").sort({ renewsAt: 1, createdAt: -1 }).lean();
  return rows.map((row) => { const restaurant = row.restaurantId as unknown as { _id: { toString(): string }; name: string; slug: string } | null; return { id: row._id.toString(), restaurant: restaurant ? { id: restaurant._id.toString(), name: restaurant.name, slug: restaurant.slug } : null, planKey: row.planKey, status: row.status, monthlyPriceCents: row.monthlyPriceCents, trialEndsAt: row.trialEndsAt?.toISOString() ?? null, renewsAt: row.renewsAt?.toISOString() ?? null }; });
}
export async function updatePlatformSubscriptionStatus(id:string,status:"trial"|"active"|"past_due"|"cancelled"|"expired"){return SubscriptionModel.findByIdAndUpdate(id,{$set:{status}},{new:true,runValidators:true}).lean();}
