import { HttpError } from "../errors/http-error";
import { OrderSectionContentModel } from "../models/OrderSectionContent";
import { defaultOrderSectionPayload, getOrderSectionOperations } from "./order-section";
import type { PublicAdminUser } from "./admin-auth";
import type { adminOrderSectionPayloadSchema } from "../validation/admin-order-section";
import type { z } from "zod";

type OrderSectionPayload = z.infer<typeof adminOrderSectionPayloadSchema>;

function actor(user: PublicAdminUser) { return { id: user.id, displayName: user.displayName }; }
function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)) as T; }

async function getOrCreate(user: PublicAdminUser) {
  const now = new Date();
  return OrderSectionContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary", draft: defaultOrderSectionPayload, published: defaultOrderSectionPayload,
        hasUnpublishedChanges: false, publishedAt: now, publishedBy: actor(user), updatedBy: actor(user), revisions: [],
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
}

function dto(content: Awaited<ReturnType<typeof getOrCreate>>) {
  return {
    draft: content.draft, published: content.published,
    hasUnpublishedChanges: content.hasUnpublishedChanges,
    publishedAt: content.publishedAt.toISOString(), publishedBy: content.publishedBy,
    updatedAt: content.updatedAt.toISOString(), updatedBy: content.updatedBy,
    revisions: [...content.revisions].reverse().map((revision) => ({
      id: revision._id.toString(), publishedAt: revision.publishedAt.toISOString(),
      publishedBy: revision.publishedBy, heading: revision.snapshot.heading,
    })),
  };
}

export async function getAdminOrderSection(user: PublicAdminUser) {
  const [content, operations] = await Promise.all([getOrCreate(user), getOrderSectionOperations()]);
  return { content: dto(content), operations };
}

export async function updateAdminOrderSectionDraft(input: OrderSectionPayload, user: PublicAdminUser) {
  const content = await getOrCreate(user);
  content.set("draft", input);
  content.hasUnpublishedChanges = JSON.stringify(input) !== JSON.stringify(content.published);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}

export function assertOrderSectionDraftPublishable(hasUnpublishedChanges: boolean) {
  if (!hasUnpublishedChanges) throw new HttpError(409, "ORDER_SECTION_DRAFT_UNCHANGED", "Save a changed draft before publishing.");
}

export async function publishAdminOrderSection(user: PublicAdminUser) {
  const content = await getOrCreate(user);
  assertOrderSectionDraftPublishable(content.hasUnpublishedChanges);
  content.revisions.push({ snapshot: clone(content.published), publishedAt: content.publishedAt, publishedBy: content.publishedBy });
  if (content.revisions.length > 10) content.revisions.splice(0, content.revisions.length - 10);
  content.set("published", clone(content.draft));
  content.hasUnpublishedChanges = false;
  content.publishedAt = new Date();
  content.publishedBy = actor(user);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}

export async function restoreAdminOrderSectionRevision(revisionId: string, user: PublicAdminUser) {
  const content = await getOrCreate(user);
  const revision = content.revisions.find((item) => item._id.toString() === revisionId);
  if (!revision) throw new HttpError(404, "ORDER_SECTION_REVISION_NOT_FOUND", "Order Section revision not found.");
  content.set("draft", clone(revision.snapshot));
  content.hasUnpublishedChanges = JSON.stringify(content.draft) !== JSON.stringify(content.published);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}
