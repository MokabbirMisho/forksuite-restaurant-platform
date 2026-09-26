import { RestaurantModel } from "../models/Restaurant";
import { SubscriptionModel } from "../models/Subscription";

export async function getPlatformDashboard() {
  const [totalRestaurants, activeSubscriptions, attentionSubscriptions, revenueRows] = await Promise.all([
    RestaurantModel.countDocuments({ "lifecycle.status": { $ne: "archived" } }),
    SubscriptionModel.countDocuments({ status: { $in: ["active", "trial"] } }),
    SubscriptionModel.countDocuments({ status: { $in: ["past_due", "expired"] } }),
    SubscriptionModel.aggregate<{ total: number }>([{ $match: { status: { $in: ["active", "trial"] } } }, { $group: { _id: null, total: { $sum: "$monthlyPriceCents" } } }]),
  ]);
  return { totalRestaurants, activeSubscriptions, attentionSubscriptions, monthlyRecurringRevenueCents: revenueRows[0]?.total ?? 0, generatedAt: new Date().toISOString() };
}
