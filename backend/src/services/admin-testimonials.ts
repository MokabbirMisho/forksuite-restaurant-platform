import { HttpError } from "../errors/http-error";
import { TestimonialsContentModel } from "../models/TestimonialsContent";
import { defaultTestimonialsPayload } from "./testimonials";
import type { PublicAdminUser } from "./admin-auth";
import type { adminTestimonialsPayloadSchema } from "../validation/admin-testimonials";
import type { z } from "zod";

type TestimonialsPayload = z.infer<typeof adminTestimonialsPayloadSchema>;
const actor = (user: PublicAdminUser) => ({ id: user.id, displayName: user.displayName });
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

async function getOrCreate(user: PublicAdminUser) {
  const now = new Date();
  return TestimonialsContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary", draft: defaultTestimonialsPayload, published: defaultTestimonialsPayload, hasUnpublishedChanges: false, publishedAt: now, publishedBy: actor(user), updatedBy: actor(user) } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
}

function dto(content: Awaited<ReturnType<typeof getOrCreate>>) {
  return { draft: content.draft, published: content.published, hasUnpublishedChanges: content.hasUnpublishedChanges, publishedAt: content.publishedAt.toISOString(), publishedBy: content.publishedBy, updatedAt: content.updatedAt.toISOString(), updatedBy: content.updatedBy, revisions: [...content.revisions].reverse().map((revision) => ({ id: revision._id.toString(), publishedAt: revision.publishedAt.toISOString(), publishedBy: revision.publishedBy, heading: revision.snapshot.heading, testimonialCount: revision.snapshot.testimonials.length })) };
}

export async function getAdminTestimonialsContent(user: PublicAdminUser) { return { content: dto(await getOrCreate(user)) }; }

export async function updateAdminTestimonialsDraft(input: TestimonialsPayload, user: PublicAdminUser) {
  const content = await getOrCreate(user); content.set("draft", input); content.hasUnpublishedChanges = JSON.stringify(input) !== JSON.stringify(content.published); content.updatedBy = actor(user); await content.save(); return { content: dto(content) };
}

export function assertTestimonialsDraftPublishable(changed: boolean) { if (!changed) throw new HttpError(409, "TESTIMONIALS_DRAFT_UNCHANGED", "Save a changed draft before publishing."); }

export async function publishAdminTestimonialsContent(user: PublicAdminUser) {
  const content = await getOrCreate(user); assertTestimonialsDraftPublishable(content.hasUnpublishedChanges); const now = new Date();
  content.revisions.push({ snapshot: clone(content.published), publishedAt: content.publishedAt, publishedBy: content.publishedBy });
  if (content.revisions.length > 10) content.revisions.splice(0, content.revisions.length - 10);
  content.set("published", clone(content.draft)); content.hasUnpublishedChanges = false; content.publishedAt = now; content.publishedBy = actor(user); content.updatedBy = actor(user); await content.save(); return { content: dto(content) };
}

export async function restoreAdminTestimonialsRevision(revisionId: string, user: PublicAdminUser) {
  const content = await getOrCreate(user); const revision = content.revisions.find((item) => item._id.toString() === revisionId);
  if (!revision) throw new HttpError(404, "TESTIMONIALS_REVISION_NOT_FOUND", "Testimonials revision not found.");
  content.set("draft", clone(revision.snapshot)); content.hasUnpublishedChanges = JSON.stringify(content.draft) !== JSON.stringify(content.published); content.updatedBy = actor(user); await content.save(); return { content: dto(content) };
}
