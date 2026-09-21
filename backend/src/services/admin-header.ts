import { HttpError } from "../errors/http-error";
import { HeaderSettingsModel } from "../models/HeaderSettings";
import { RestaurantModel } from "../models/Restaurant";
import { defaultHeaderSettings } from "./header";
import type { PublicAdminUser } from "./admin-auth";
import type { adminHeaderSettingsSchema, adminNavigationItemCreateSchema, adminNavigationItemUpdateSchema } from "../validation/admin-header";
import type { z } from "zod";

type HeaderInput = z.infer<typeof adminHeaderSettingsSchema>;
type NavigationCreate = z.infer<typeof adminNavigationItemCreateSchema>;
type NavigationUpdate = z.infer<typeof adminNavigationItemUpdateSchema>;

function actor(user: PublicAdminUser) {
  return { id: user.id, displayName: user.displayName };
}

async function getOrCreate(user: PublicAdminUser) {
  return HeaderSettingsModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { ...defaultHeaderSettings, singletonKey: "primary", updatedBy: actor(user) } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
}

function dto(settings: {
  displayName: string;
  logoUrl: string;
  locationLabel: string;
  navigationItems: Array<{
    key: string;
    label: { de: string; en: string };
    url: string;
    displayOrder: number;
    isActive: boolean;
    showDesktop: boolean;
    showMobile: boolean;
    isRequired: boolean;
  }>;
  orderButton: { label: { de: string; en: string }; isVisible: boolean };
  languageSwitcherVisible: boolean;
  phoneShortcutVisible: boolean;
  updatedBy: { id: string; displayName: string };
  updatedAt: Date;
}) {
  return {
    displayName: settings.displayName,
    logoUrl: settings.logoUrl,
    locationLabel: settings.locationLabel,
    navigationItems: [...settings.navigationItems].sort((a, b) => a.displayOrder - b.displayOrder),
    orderButton: settings.orderButton,
    languageSwitcherVisible: settings.languageSwitcherVisible,
    phoneShortcutVisible: settings.phoneShortcutVisible,
    updatedBy: settings.updatedBy,
    updatedAt: settings.updatedAt.toISOString(),
  };
}

export async function getAdminHeaderSettings(user: PublicAdminUser) {
  const [settings, restaurant] = await Promise.all([getOrCreate(user), RestaurantModel.findOne({}).select({ name: 1, logoUrl: 1 }).lean()]);
  return { header: { ...dto(settings as never), displayName: restaurant?.name ?? settings.displayName, logoUrl: restaurant?.logoUrl ?? settings.logoUrl } };
}

export async function updateAdminHeaderSettings(input: HeaderInput, user: PublicAdminUser) {
  const settings = await getOrCreate(user);
  settings.set({ ...input, updatedBy: actor(user) });
  await settings.save();
  await RestaurantModel.updateOne({}, { $set: { name: input.displayName, logoUrl: input.logoUrl, settingsUpdatedBy: actor(user) } });
  return { header: dto(settings as never) };
}

export async function createAdminNavigationItem(input: NavigationCreate, user: PublicAdminUser) {
  const settings = await getOrCreate(user);
  if (settings.navigationItems.some((item) => item.key === input.key)) {
    throw new HttpError(409, "NAVIGATION_KEY_EXISTS", "This navigation key already exists.");
  }
  settings.navigationItems.push({ ...input, isRequired: false });
  settings.updatedBy = actor(user);
  await settings.save();
  return { header: dto(settings as never) };
}

export function assertRequiredNavigationUpdate(
  item: { isRequired: boolean },
  input: Pick<NavigationUpdate, "url" | "isActive">,
) {
  if (!item.isRequired) return;
  if (input.url !== undefined && input.url !== "/menu") {
    throw new HttpError(409, "REQUIRED_ROUTE_PROTECTED", "The required Menu route must remain /menu.");
  }
  if (input.isActive === false) {
    throw new HttpError(409, "REQUIRED_ROUTE_PROTECTED", "The required Menu navigation item cannot be deactivated.");
  }
}

export async function updateAdminNavigationItem(key: string, input: NavigationUpdate, user: PublicAdminUser) {
  const settings = await getOrCreate(user);
  const item = settings.navigationItems.find((navigationItem) => navigationItem.key === key);
  if (!item) throw new HttpError(404, "NAVIGATION_ITEM_NOT_FOUND", "Navigation item not found.");
  assertRequiredNavigationUpdate(item, input);
  item.set(input);
  settings.updatedBy = actor(user);
  await settings.save();
  return { header: dto(settings as never) };
}
