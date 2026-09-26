import { HttpError } from "../errors/http-error";
import { RestaurantModel } from "../models/Restaurant";
import type { PublicAdminUser } from "./admin-auth";
import type { adminGeneralSettingsSchema } from "../validation/admin-general-settings";
import type { z } from "zod";

type GeneralInput = z.infer<typeof adminGeneralSettingsSchema>;

async function findRestaurant() {
  const restaurant = await RestaurantModel.findOne({});
  if (!restaurant) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant settings are not configured.");
  return restaurant;
}

function dto(restaurant: NonNullable<Awaited<ReturnType<typeof RestaurantModel.findOne>>>) {
  const ordering = restaurant.ordering!;
  return {
    identity: { name: restaurant.name, slug: restaurant.slug, logoUrl: restaurant.logoUrl, tagline: restaurant.tagline, defaultLocale: restaurant.defaultLocale, enabledLocales: restaurant.enabledLocales, currency: restaurant.currency },
    ordering: { onlineOrderingEnabled: ordering.onlineOrderingEnabled, delivery: ordering.delivery, pickup: ordering.pickup, allowAsap: ordering.allowAsap, allowScheduled: ordering.allowScheduled, autoAcceptOrders: true },
    payments: { cashEnabled: true, cardEnabled: false, paypalEnabled: false },
    theme: restaurant.theme,
    implementation: { cardPaymentsAvailable: false, paypalAvailable: false, printerIntegrationAvailable: false },
    updatedAt: restaurant.updatedAt.toISOString(), updatedBy: restaurant.settingsUpdatedBy ?? { id: "system", displayName: "System" },
  };
}

export async function getAdminGeneralSettings() { return { settings: dto(await findRestaurant()) }; }

export async function updateAdminGeneralSettings(input: GeneralInput, user: PublicAdminUser) {
  const restaurant = await findRestaurant();
  restaurant.set("name", input.identity.name); restaurant.set("logoUrl", input.identity.logoUrl); restaurant.set("tagline", input.identity.tagline); restaurant.set("defaultLocale", input.identity.defaultLocale); restaurant.set("enabledLocales", input.identity.enabledLocales);
  restaurant.set("ordering", { ...input.ordering, autoAcceptOrders: true });
  restaurant.set("payments", { cashEnabled: true, cardEnabled: false, paypalEnabled: false });
  restaurant.set("theme", input.theme); restaurant.set("settingsUpdatedBy", { id: user.id, displayName: user.displayName });
  await restaurant.save(); return { settings: dto(restaurant) };
}

export async function getPublicGeneralSettings(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const restaurant = await RestaurantModel.findOne({ slug }).lean();
  if (!restaurant) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant settings are not configured.");
  const ordering = restaurant.ordering!;
  return {
    name: restaurant.name, logoUrl: restaurant.logoUrl, tagline: { de: restaurant.tagline.de, en: restaurant.tagline.en || restaurant.tagline.de }, defaultLocale: restaurant.defaultLocale, enabledLocales: restaurant.enabledLocales, currency: restaurant.currency,
    ordering: { onlineOrderingEnabled: ordering.onlineOrderingEnabled, delivery: ordering.delivery, pickup: ordering.pickup, allowAsap: ordering.allowAsap, allowScheduled: ordering.allowScheduled },
    payments: { cashEnabled: true, cardEnabled: false, paypalEnabled: false }, theme: restaurant.theme,
  };
}
