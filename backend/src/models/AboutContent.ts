import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true, maxlength: 4000 },
    en: { type: String, default: "", trim: true, maxlength: 4000 },
  },
  { _id: false },
);

const localizedOptionalTextSchema = new Schema(
  {
    de: { type: String, default: "", trim: true, maxlength: 300 },
    en: { type: String, default: "", trim: true, maxlength: 300 },
  },
  { _id: false },
);

const highlightSchema = new Schema(
  {
    label: { type: localizedTextSchema, required: true },
    value: { type: localizedTextSchema, required: true },
  },
  { _id: false },
);

const aboutPayloadSchema = new Schema(
  {
    eyebrow: { type: localizedTextSchema, required: true },
    heading: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema, required: true },
    mainImageUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    mainImageAlt: { type: localizedOptionalTextSchema, required: true },
    secondaryImageUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    secondaryImageAlt: { type: localizedOptionalTextSchema, required: true },
    highlights: { type: [highlightSchema], default: [] },
    layout: { type: String, enum: ["image-left", "image-right"], default: "image-left" },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false },
);

const contentEditorSchema = new Schema(
  {
    id: { type: String, required: true },
    displayName: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false },
);

const revisionSchema = new Schema(
  {
    snapshot: { type: aboutPayloadSchema, required: true },
    publishedAt: { type: Date, required: true },
    publishedBy: { type: contentEditorSchema, required: true },
  },
  { _id: true },
);

const aboutContentSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    singletonKey: { type: String, required: true, default: "primary", select: false },
    draft: { type: aboutPayloadSchema, required: true },
    published: { type: aboutPayloadSchema, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    publishedAt: { type: Date, required: true },
    publishedBy: { type: contentEditorSchema, required: true },
    updatedBy: { type: contentEditorSchema, required: true },
    revisions: { type: [revisionSchema], default: [] },
  },
  { timestamps: true, strict: "throw" },
);

export type AboutContent = InferSchemaType<typeof aboutContentSchema>;

export const AboutContentModel =
  (mongoose.models.AboutContent as mongoose.Model<AboutContent> | undefined) ??
  mongoose.model<AboutContent>("AboutContent", aboutContentSchema);
