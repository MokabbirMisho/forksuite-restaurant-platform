import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true, maxlength: 1000 },
    en: { type: String, default: "", trim: true, maxlength: 1000 },
  },
  { _id: false },
);

const orderSectionPayloadSchema = new Schema(
  {
    heading: { type: localizedTextSchema, required: true },
    supportingText: { type: localizedTextSchema, required: true },
    buttonLabel: { type: localizedTextSchema, required: true },
    deliveryLabel: { type: localizedTextSchema, required: true },
    pickupLabel: { type: localizedTextSchema, required: true },
    backgroundImageUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    backgroundColor: { type: String, match: /^#[0-9a-f]{6}$/i, default: "#e85d32" },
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
    snapshot: { type: orderSectionPayloadSchema, required: true },
    publishedAt: { type: Date, required: true },
    publishedBy: { type: contentEditorSchema, required: true },
  },
  { _id: true },
);

const orderSectionContentSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
  singletonKey: { type: String, required: true, default: "primary", select: false },
    draft: { type: orderSectionPayloadSchema, required: true },
    published: { type: orderSectionPayloadSchema, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    publishedAt: { type: Date, required: true },
    publishedBy: { type: contentEditorSchema, required: true },
    updatedBy: { type: contentEditorSchema, required: true },
    revisions: { type: [revisionSchema], default: [] },
  },
  { timestamps: true, strict: "throw" },
);

export type OrderSectionContent = InferSchemaType<typeof orderSectionContentSchema>;

export const OrderSectionContentModel =
  (mongoose.models.OrderSectionContent as mongoose.Model<OrderSectionContent> | undefined) ??
  mongoose.model<OrderSectionContent>("OrderSectionContent", orderSectionContentSchema);
