import { HttpError } from "../errors/http-error";
import { NewsTickerMessageModel } from "../models/NewsTickerMessage";
import type { PublicAdminUser } from "./admin-auth";
import type { adminNewsTickerCreateSchema, adminNewsTickerUpdateSchema } from "../validation/admin-news-ticker";
import type { z } from "zod";

type CreateInput = z.infer<typeof adminNewsTickerCreateSchema>;
type UpdateInput = z.infer<typeof adminNewsTickerUpdateSchema>;

function publicationState(message: { status: string; isActive: boolean; startsAt?: Date | null; endsAt?: Date | null }) {
  const now = Date.now();
  if (message.status === "draft") return "draft" as const;
  if (!message.isActive) return "inactive" as const;
  if (message.startsAt && message.startsAt.getTime() > now) return "scheduled" as const;
  if (message.endsAt && message.endsAt.getTime() <= now) return "expired" as const;
  return "live" as const;
}

function dto(message: {
  _id: { toString(): string };
  message: { de: string; en: string };
  linkUrl: string;
  startsAt?: Date | null;
  endsAt?: Date | null;
  backgroundColor: string;
  textColor: string;
  displayOrder: number;
  status: "draft" | "published";
  isActive: boolean;
  updatedBy: { id: string; displayName: string };
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: message._id.toString(),
    message: message.message,
    linkUrl: message.linkUrl,
    startsAt: message.startsAt?.toISOString() ?? null,
    endsAt: message.endsAt?.toISOString() ?? null,
    backgroundColor: message.backgroundColor,
    textColor: message.textColor,
    displayOrder: message.displayOrder,
    status: message.status,
    isActive: message.isActive,
    publicationState: publicationState(message),
    updatedBy: message.updatedBy,
    createdAt: message.createdAt.toISOString(),
    updatedAt: message.updatedAt.toISOString(),
  };
}

function actor(user: PublicAdminUser) {
  return { id: user.id, displayName: user.displayName };
}

function assertWindow(startsAt: string | null | undefined, endsAt: string | null | undefined) {
  if (startsAt && endsAt && new Date(startsAt) >= new Date(endsAt)) {
    throw new HttpError(422, "INVALID_PUBLICATION_WINDOW", "End time must be after the start time.");
  }
}

export async function getAdminNewsTicker() {
  const messages = await NewsTickerMessageModel.find({}).sort({ displayOrder: 1, createdAt: 1 }).lean();
  return { messages: messages.map((message) => dto(message as never)) };
}

export async function createAdminNewsTickerMessage(input: CreateInput, user: PublicAdminUser) {
  assertWindow(input.startsAt, input.endsAt);
  const message = await NewsTickerMessageModel.create({ ...input, updatedBy: actor(user) });
  return { message: dto(message) };
}

export async function updateAdminNewsTickerMessage(id: string, input: UpdateInput, user: PublicAdminUser) {
  const existing = await NewsTickerMessageModel.findById(id);
  if (!existing) throw new HttpError(404, "NEWS_TICKER_NOT_FOUND", "News ticker message not found.");
  const startsAt = input.startsAt === undefined ? existing.startsAt?.toISOString() ?? null : input.startsAt;
  const endsAt = input.endsAt === undefined ? existing.endsAt?.toISOString() ?? null : input.endsAt;
  assertWindow(startsAt, endsAt);
  existing.set({ ...input, updatedBy: actor(user) });
  await existing.save();
  return { message: dto(existing) };
}
