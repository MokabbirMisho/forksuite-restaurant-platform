import { HttpError } from "../errors/http-error";
import { AboutContentModel } from "../models/AboutContent";
import { defaultAboutPayload } from "./about";
import type { PublicAdminUser } from "./admin-auth";
import type { adminAboutPayloadSchema } from "../validation/admin-about";
import type { z } from "zod";

type AboutPayload = z.infer<typeof adminAboutPayloadSchema>;

function actor(user: PublicAdminUser) { return { id: user.id, displayName: user.displayName }; }
function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)) as T; }

async function getOrCreate(user: PublicAdminUser) {
  const now = new Date();
  return AboutContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        draft: defaultAboutPayload,
        published: defaultAboutPayload,
        hasUnpublishedChanges: false,
        publishedAt: now,
        publishedBy: actor(user),
        updatedBy: actor(user),
      },
    },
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
    })),
  };
}

export async function getAdminAboutContent(user: PublicAdminUser) {
  return { content: dto(await getOrCreate(user)) };
}

export async function updateAdminAboutDraft(input: AboutPayload, user: PublicAdminUser) {
  const content = await getOrCreate(user);
  content.set("draft", input);
  content.hasUnpublishedChanges = JSON.stringify(input) !== JSON.stringify(content.published);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}

export function assertAboutDraftPublishable(hasUnpublishedChanges: boolean) {
  if (!hasUnpublishedChanges) {
    throw new HttpError(409, "ABOUT_DRAFT_UNCHANGED", "Save a changed draft before publishing.");
  }
}

export async function publishAdminAboutContent(user: PublicAdminUser) {
  const content = await getOrCreate(user);
  assertAboutDraftPublishable(content.hasUnpublishedChanges);
  const now = new Date();
  content.revisions.push({
    snapshot: clone(content.published),
    publishedAt: content.publishedAt,
    publishedBy: content.publishedBy,
  });
  if (content.revisions.length > 10) content.revisions.splice(0, content.revisions.length - 10);
  content.set("published", clone(content.draft));
  content.hasUnpublishedChanges = false;
  content.publishedAt = now;
  content.publishedBy = actor(user);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}

export async function restoreAdminAboutRevision(revisionId: string, user: PublicAdminUser) {
  const content = await getOrCreate(user);
  const revision = content.revisions.find((item) => item._id.toString() === revisionId);
  if (!revision) throw new HttpError(404, "ABOUT_REVISION_NOT_FOUND", "About Us revision not found.");
  content.set("draft", clone(revision.snapshot));
  content.hasUnpublishedChanges = JSON.stringify(content.draft) !== JSON.stringify(content.published);
  content.updatedBy = actor(user);
  await content.save();
  return { content: dto(content) };
}
