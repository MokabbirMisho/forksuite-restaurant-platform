import { RestaurantModel } from "../models/Restaurant";
import { SubscriptionModel } from "../models/Subscription";

export async function listPlatformRestaurants(status?: "onboarding" | "active" | "suspended" | "archived") {
  const restaurants = await RestaurantModel.find(status ? { "lifecycle.status": status } : {}).sort({ createdAt: -1 }).lean();
  const subscriptions = await SubscriptionModel.find({ restaurantId: { $in: restaurants.map((restaurant) => restaurant._id) } }).lean();
  const subscriptionByRestaurant = new Map(subscriptions.map((subscription) => [subscription.restaurantId.toString(), subscription]));
  return restaurants.map((restaurant) => ({
    id: restaurant._id.toString(), name: restaurant.name, slug: restaurant.slug,
    city: restaurant.contact?.city ?? "", status: restaurant.lifecycle?.status ?? "onboarding",
    onboardingStep: restaurant.lifecycle?.onboardingStep ?? 0,
    subscription: subscriptionByRestaurant.get(restaurant._id.toString()) ?? null,
  }));
}

export async function createPlatformRestaurant(input: { name: string; slug: string; email: string; city: string; planKey: string; trialDays: number }) {
  const restaurant = await RestaurantModel.create({
    name: input.name, slug: input.slug,
    tagline: { de: input.name, en: input.name },
    contact: { email: input.email, city: input.city },
    lifecycle: { status: "onboarding", onboardingStep: 1 },
  });
  const now = new Date();
  await SubscriptionModel.create({
    restaurantId: restaurant._id, planKey: input.planKey, status: "trial", monthlyPriceCents: 0,
    startedAt: now, trialEndsAt: new Date(now.getTime() + input.trialDays * 24 * 60 * 60 * 1000),
  });
  return listPlatformRestaurants("onboarding").then((items) => items.find((item) => item.id === restaurant._id.toString()) ?? null);
}

export async function updatePlatformRestaurant(id: string, input: { name?: string; email?: string; city?: string }) {
  const restaurant = await RestaurantModel.findByIdAndUpdate(id, { $set: { ...(input.name ? { name: input.name } : {}), ...(input.email !== undefined ? { "contact.email": input.email } : {}), ...(input.city !== undefined ? { "contact.city": input.city } : {}) } }, { new: true, runValidators: true }).lean();
  return restaurant ? { id: restaurant._id.toString(), name: restaurant.name, slug: restaurant.slug, city: restaurant.contact?.city ?? "", status: restaurant.lifecycle?.status ?? "onboarding" } : null;
}

export async function updatePlatformRestaurantStatus(id: string, status: "onboarding" | "active" | "suspended" | "archived") {
  const restaurant = await RestaurantModel.findByIdAndUpdate(id, { $set: { "lifecycle.status": status } }, { new: true, runValidators: true }).lean();
  return restaurant ? { id: restaurant._id.toString(), name: restaurant.name, status: restaurant.lifecycle?.status ?? status } : null;
}
