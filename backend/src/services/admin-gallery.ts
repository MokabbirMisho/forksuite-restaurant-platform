import { HttpError } from "../errors/http-error";
import { GalleryContentModel } from "../models/GalleryContent";
import { defaultGalleryPayload } from "./gallery";
import type { PublicAdminUser } from "./admin-auth";
import type { adminGalleryPayloadSchema } from "../validation/admin-gallery";
import type { z } from "zod";

type GalleryPayload = z.infer<typeof adminGalleryPayloadSchema>;

function actor(user: PublicAdminUser) { return { id: user.id, displayName: user.displayName }; }
function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)) as T; }

async function getOrCreate(user: PublicAdminUser) {
  const now = new Date();
  return GalleryContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary", draft: defaultGalleryPayload, published: defaultGalleryPayload, hasUnpublishedChanges: false, publishedAt: now, publishedBy: actor(user), updatedBy: actor(user) } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
}

function dto(content: Awaited<ReturnType<typeof getOrCreate>>) {
  return {
    draft: content.draft,
    published: content.published,
    hasUnpublishedChanges: content.hasUnpublishedChanges,
    publishedAt: content.publishedAt.toISOString(),
    publishedBy: content.publishedBy,
    updatedAt: content.updatedAt.toISOString(),
    updatedBy: content.updatedBy,
    revisions: [...content.revisions].reverse().map((revision) => ({
      id: revision._id.toString(),
      publishedAt: revision.publishedAt.toISOString(),
      publishedBy: revision.publishedBy,
      heading: revision.snapshot.heading,
      imageCount: revision.snapshot.images.length,
    })),
  };
}

export async function getAdminGalleryContent(user: PublicAdminUser) { return { content: dto(await getOrCreate(user)) }; }

export async function updateAdminGalleryDraft(input: GalleryPayload, user: PublicAdminUser) {
  const content = await getOrCreate(user);
  content.set("draft", input);
  content.hasUnpublishedChanges = JSON.stringify(input) !== JSON.stringify(content.published);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}

export function assertGalleryDraftPublishable(hasUnpublishedChanges: boolean) {
  if (!hasUnpublishedChanges) throw new HttpError(409, "GALLERY_DRAFT_UNCHANGED", "Save a changed draft before publishing.");
}

export async function publishAdminGalleryContent(user: PublicAdminUser) {
  const content = await getOrCreate(user);
  assertGalleryDraftPublishable(content.hasUnpublishedChanges);
  const now = new Date();
  content.revisions.push({ snapshot: clone(content.published), publishedAt: content.publishedAt, publishedBy: content.publishedBy });
  if (content.revisions.length > 10) content.revisions.splice(0, content.revisions.length - 10);
  content.set("published", clone(content.draft));
  content.hasUnpublishedChanges = false;
  content.publishedAt = now;
  content.publishedBy = actor(user);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}

export async function restoreAdminGalleryRevision(revisionId: string, user: PublicAdminUser) {
  const content = await getOrCreate(user);
  const revision = content.revisions.find((item) => item._id.toString() === revisionId);
  if (!revision) throw new HttpError(404, "GALLERY_REVISION_NOT_FOUND", "Gallery revision not found.");
  content.set("draft", clone(revision.snapshot));
  content.hasUnpublishedChanges = JSON.stringify(content.draft) !== JSON.stringify(content.published);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}
