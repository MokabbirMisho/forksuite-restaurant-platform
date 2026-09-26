import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true, maxlength: 180 },
    en: { type: String, default: "", trim: true, maxlength: 180 },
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

const newsTickerMessageSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    seedKey: { type: String, trim: true, unique: true, sparse: true, select: false },
    message: { type: localizedTextSchema, required: true },
    linkUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    backgroundColor: { type: String, match: /^#[0-9a-f]{6}$/i, default: "#171512" },
    textColor: { type: String, match: /^#[0-9a-f]{6}$/i, default: "#f7f3ea" },
    displayOrder: { type: Number, min: 0, max: 10000, default: 0 },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    isActive: { type: Boolean, default: true, index: true },
    updatedBy: { type: contentEditorSchema, required: true },
  },
  { timestamps: true, strict: "throw" },
);

newsTickerMessageSchema.index({ status: 1, isActive: 1, displayOrder: 1 });

export type NewsTickerMessage = InferSchemaType<typeof newsTickerMessageSchema>;

export const NewsTickerMessageModel =
  (mongoose.models.NewsTickerMessage as mongoose.Model<NewsTickerMessage> | undefined) ??
  mongoose.model<NewsTickerMessage>("NewsTickerMessage", newsTickerMessageSchema);
