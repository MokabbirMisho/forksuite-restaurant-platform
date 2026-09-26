import { HttpError } from "../errors/http-error";
import { RestaurantModel } from "../models/Restaurant";
import type { PublicAdminUser } from "./admin-auth";
import type { adminContactSettingsSchema } from "../validation/admin-contact";
import type { z } from "zod";

type ContactInput = z.infer<typeof adminContactSettingsSchema>;
const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export const defaultOpeningHours = days.map((day) => ({ day, isClosed: day === "sunday", opensAt: day === "sunday" ? "" : "12:00", closesAt: day === "sunday" ? "" : "22:00" }));
export const defaultContactContent = { eyebrow: { de: "Kontakt", en: "Contact" }, heading: { de: "Besuchen Sie uns", en: "Come visit us" }, description: { de: "Wir freuen uns auf Ihren Besuch.", en: "We look forward to welcoming you." }, isVisible: true, showMap: true, mapZoom: 15 };

function localized(value: { de: string; en: string }) { return { de: value.de, en: value.en || value.de }; }
function hoursDto(hours: Array<{ day: string; isClosed: boolean; opensAt: string; closesAt: string }>) {
  return hours.map(({ day, isClosed, opensAt, closesAt }) => ({ day, isClosed, opensAt, closesAt }));
}
function dto(restaurant: NonNullable<Awaited<ReturnType<typeof RestaurantModel.findOne>>>) {
  const coordinates = restaurant.location?.coordinates ?? [];
  return {
    contact: restaurant.contact,
    location: { latitude: coordinates.length === 2 ? coordinates[1] : null, longitude: coordinates.length === 2 ? coordinates[0] : null },
    openingHours: hoursDto(restaurant.openingHours.length ? restaurant.openingHours : defaultOpeningHours),
    content: restaurant.contactSection ?? defaultContactContent,
    updatedAt: restaurant.updatedAt.toISOString(),
    updatedBy: restaurant.settingsUpdatedBy ?? { id: "system", displayName: "System" },
  };
}

async function findRestaurant() {
  const restaurant = await RestaurantModel.findOne({});
  if (!restaurant) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant settings are not configured.");
  return restaurant;
}

export async function getAdminContactSettings() { return { settings: dto(await findRestaurant()) }; }

export async function updateAdminContactSettings(input: ContactInput, user: PublicAdminUser) {
  const restaurant = await findRestaurant();
  restaurant.set("contact", input.contact);
  restaurant.set("location", { type: "Point", coordinates: input.location.latitude === null ? [] : [input.location.longitude, input.location.latitude] });
  restaurant.set("openingHours", input.openingHours);
  restaurant.set("contactSection", input.content);
  restaurant.set("settingsUpdatedBy", { id: user.id, displayName: user.displayName });
  await restaurant.save();
  return { settings: dto(restaurant) };
}

export async function getPublicContactSettings(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const restaurant = await RestaurantModel.findOne({ slug }).lean();
  if (!restaurant) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant settings are not configured.");
  const coordinates = restaurant.location?.coordinates ?? [];
  const content = restaurant.contactSection ?? defaultContactContent;
  return {
    restaurantName: restaurant.name,
    contact: restaurant.contact,
    location: { latitude: coordinates.length === 2 ? coordinates[1] : null, longitude: coordinates.length === 2 ? coordinates[0] : null },
    openingHours: hoursDto(restaurant.openingHours?.length ? restaurant.openingHours : defaultOpeningHours),
    content: { ...content, eyebrow: localized(content.eyebrow), heading: localized(content.heading), description: localized(content.description) },
  };
}
