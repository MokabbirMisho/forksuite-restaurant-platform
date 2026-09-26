import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema({
  de: { type: String, required: true, trim: true, maxlength: 300 },
  en: { type: String, default: "", trim: true, maxlength: 300 },
}, { _id: false });

const localizedOptionalTextSchema = new Schema({
  de: { type: String, default: "", trim: true, maxlength: 300 },
  en: { type: String, default: "", trim: true, maxlength: 300 },
}, { _id: false });

const galleryImageSchema = new Schema({
  key: { type: String, required: true, trim: true, maxlength: 80 },
  imageUrl: { type: String, required: true, trim: true, maxlength: 1000 },
  alt: { type: localizedTextSchema, required: true },
  caption: { type: localizedOptionalTextSchema, required: true },
  displayOrder: { type: Number, required: true, min: 0, max: 999 },
  isActive: { type: Boolean, default: true },
}, { _id: false });

const galleryPayloadSchema = new Schema({
  eyebrow: { type: localizedTextSchema, required: true },
  heading: { type: localizedTextSchema, required: true },
  description: { type: localizedOptionalTextSchema, required: true },
  images: { type: [galleryImageSchema], default: [] },
  isVisible: { type: Boolean, default: true },
}, { _id: false });

const contentEditorSchema = new Schema({
  id: { type: String, required: true },
  displayName: { type: String, required: true, trim: true, maxlength: 100 },
}, { _id: false });

const revisionSchema = new Schema({
  snapshot: { type: galleryPayloadSchema, required: true },
  publishedAt: { type: Date, required: true },
  publishedBy: { type: contentEditorSchema, required: true },
}, { _id: true });

const galleryContentSchema = new Schema({
  restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
  singletonKey: { type: String, required: true, default: "primary", select: false },
  draft: { type: galleryPayloadSchema, required: true },
  published: { type: galleryPayloadSchema, required: true },
  hasUnpublishedChanges: { type: Boolean, default: false },
  publishedAt: { type: Date, required: true },
  publishedBy: { type: contentEditorSchema, required: true },
  updatedBy: { type: contentEditorSchema, required: true },
  revisions: { type: [revisionSchema], default: [] },
}, { timestamps: true, strict: "throw" });

export type GalleryContent = InferSchemaType<typeof galleryContentSchema>;

export const GalleryContentModel =
  (mongoose.models.GalleryContent as mongoose.Model<GalleryContent> | undefined) ??
  mongoose.model<GalleryContent>("GalleryContent", galleryContentSchema);
