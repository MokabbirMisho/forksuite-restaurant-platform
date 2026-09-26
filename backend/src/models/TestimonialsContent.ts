import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema({
  de: { type: String, required: true, trim: true, maxlength: 1000 },
  en: { type: String, default: "", trim: true, maxlength: 1000 },
}, { _id: false });

const testimonialSchema = new Schema({
  key: { type: String, required: true, trim: true, maxlength: 80 },
  customerName: { type: String, required: true, trim: true, maxlength: 120 },
  customerDetail: { type: localizedTextSchema, required: true },
  quote: { type: localizedTextSchema, required: true },
  avatarUrl: { type: String, trim: true, maxlength: 1000, default: "" },
  rating: { type: Number, required: true, min: 1, max: 5 },
  displayOrder: { type: Number, required: true, min: 0, max: 999 },
  isActive: { type: Boolean, default: true },
}, { _id: false });

const testimonialsPayloadSchema = new Schema({
  eyebrow: { type: localizedTextSchema, required: true },
  heading: { type: localizedTextSchema, required: true },
  description: { type: localizedTextSchema, required: true },
  testimonials: { type: [testimonialSchema], default: [] },
  isVisible: { type: Boolean, default: true },
}, { _id: false });

const editorSchema = new Schema({
  id: { type: String, required: true },
  displayName: { type: String, required: true, trim: true, maxlength: 100 },
}, { _id: false });

const revisionSchema = new Schema({
  snapshot: { type: testimonialsPayloadSchema, required: true },
  publishedAt: { type: Date, required: true },
  publishedBy: { type: editorSchema, required: true },
}, { _id: true });

const testimonialsContentSchema = new Schema({
  restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
  singletonKey: { type: String, required: true, default: "primary", select: false },
  draft: { type: testimonialsPayloadSchema, required: true },
  published: { type: testimonialsPayloadSchema, required: true },
  hasUnpublishedChanges: { type: Boolean, default: false },
  publishedAt: { type: Date, required: true },
  publishedBy: { type: editorSchema, required: true },
  updatedBy: { type: editorSchema, required: true },
  revisions: { type: [revisionSchema], default: [] },
}, { timestamps: true, strict: "throw" });

export type TestimonialsContent = InferSchemaType<typeof testimonialsContentSchema>;

export const TestimonialsContentModel =
  (mongoose.models.TestimonialsContent as mongoose.Model<TestimonialsContent> | undefined) ??
  mongoose.model<TestimonialsContent>("TestimonialsContent", testimonialsContentSchema);
