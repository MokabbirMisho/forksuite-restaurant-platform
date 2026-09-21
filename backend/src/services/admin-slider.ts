import { HttpError } from "../errors/http-error";
import { HomepageSlideModel } from "../models/HomepageSlide";
import { SliderSettingsModel } from "../models/SliderSettings";
import type { PublicAdminUser } from "./admin-auth";
import type { adminSlideCreateSchema, adminSlideUpdateSchema } from "../validation/admin-slider";
import type { z } from "zod";

type SlideCreate = z.infer<typeof adminSlideCreateSchema>;
type SlideUpdate = z.infer<typeof adminSlideUpdateSchema>;

function actor(user: PublicAdminUser) { return { id: user.id, displayName: user.displayName }; }

function publicationState(slide: { status: string; isActive: boolean; startsAt?: Date | null; endsAt?: Date | null }) {
  const now = Date.now();
  if (slide.status === "draft") return "draft" as const;
  if (!slide.isActive) return "inactive" as const;
  if (slide.startsAt && slide.startsAt.getTime() > now) return "scheduled" as const;
  if (slide.endsAt && slide.endsAt.getTime() <= now) return "expired" as const;
  return "live" as const;
}

function dto(slide: {
  _id: { toString(): string };
  title: { de: string; en: string };
  subtitle: { de: string; en: string };
  buttonLabel: { de: string; en: string };
  buttonUrl: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  textPosition: "left" | "center" | "right";
  overlayOpacity: number;
  displayOrder: number;
  status: "draft" | "published";
  isActive: boolean;
  startsAt?: Date | null;
  endsAt?: Date | null;
  updatedBy: { id: string; displayName: string };
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: slide._id.toString(), title: slide.title, subtitle: slide.subtitle,
    buttonLabel: slide.buttonLabel, buttonUrl: slide.buttonUrl,
    desktopImageUrl: slide.desktopImageUrl, mobileImageUrl: slide.mobileImageUrl,
    textPosition: slide.textPosition, overlayOpacity: slide.overlayOpacity,
    displayOrder: slide.displayOrder, status: slide.status, isActive: slide.isActive,
    startsAt: slide.startsAt?.toISOString() ?? null, endsAt: slide.endsAt?.toISOString() ?? null,
    publicationState: publicationState(slide), updatedBy: slide.updatedBy,
    createdAt: slide.createdAt.toISOString(), updatedAt: slide.updatedAt.toISOString(),
  };
}

function assertWindow(startsAt: string | null | undefined, endsAt: string | null | undefined) {
  if (startsAt && endsAt && new Date(startsAt) >= new Date(endsAt)) {
    throw new HttpError(422, "INVALID_PUBLICATION_WINDOW", "End time must be after the start time.");
  }
}

function assertButton(label: { de: string }, url: string) {
  if (Boolean(label.de) !== Boolean(url)) {
    throw new HttpError(422, "INVALID_SLIDE_BUTTON", "German button label and destination must be provided together.");
  }
}

async function getOrCreateSettings(user: PublicAdminUser) {
  return SliderSettingsModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary", isEnabled: true, updatedBy: actor(user) } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
}

export async function getAdminSlider(user: PublicAdminUser) {
  const [settings, slides] = await Promise.all([
    getOrCreateSettings(user),
    HomepageSlideModel.find({}).sort({ displayOrder: 1, createdAt: 1 }).lean(),
  ]);
  return {
    settings: { isEnabled: settings.isEnabled, updatedAt: settings.updatedAt.toISOString(), updatedBy: settings.updatedBy },
    slides: slides.map((slide) => dto(slide as never)),
  };
}

export async function updateAdminSliderSettings(isEnabled: boolean, user: PublicAdminUser) {
  const settings = await getOrCreateSettings(user);
  settings.set({ isEnabled, updatedBy: actor(user) });
  await settings.save();
  return { settings: { isEnabled: settings.isEnabled, updatedAt: settings.updatedAt.toISOString(), updatedBy: settings.updatedBy } };
}

export async function createAdminSlide(input: SlideCreate, user: PublicAdminUser) {
  assertWindow(input.startsAt, input.endsAt);
  assertButton(input.buttonLabel, input.buttonUrl);
  const slide = await HomepageSlideModel.create({ ...input, updatedBy: actor(user) });
  return { slide: dto(slide) };
}

export async function updateAdminSlide(id: string, input: SlideUpdate, user: PublicAdminUser) {
  const slide = await HomepageSlideModel.findById(id);
  if (!slide) throw new HttpError(404, "SLIDE_NOT_FOUND", "Homepage slide not found.");
  const startsAt = input.startsAt === undefined ? slide.startsAt?.toISOString() ?? null : input.startsAt;
  const endsAt = input.endsAt === undefined ? slide.endsAt?.toISOString() ?? null : input.endsAt;
  const label = input.buttonLabel ?? slide.buttonLabel;
  const url = input.buttonUrl ?? slide.buttonUrl;
  assertWindow(startsAt, endsAt);
  assertButton(label, url);
  slide.set({ ...input, updatedBy: actor(user) });
  await slide.save();
  return { slide: dto(slide) };
}
