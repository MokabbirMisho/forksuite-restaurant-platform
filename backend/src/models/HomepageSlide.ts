import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true, maxlength: 300 },
    en: { type: String, default: "", trim: true, maxlength: 300 },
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

const homepageSlideSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    seedKey: { type: String, trim: true, unique: true, sparse: true, select: false },
    title: { type: localizedTextSchema, required: true },
    subtitle: { type: localizedTextSchema, required: true },
    buttonLabel: { type: localizedTextSchema, required: true },
    buttonUrl: { type: String, trim: true, maxlength: 1000, default: "/menu" },
    desktopImageUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    mobileImageUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    textPosition: { type: String, enum: ["left", "center", "right"], default: "left" },
    overlayOpacity: { type: Number, min: 0, max: 90, default: 35 },
    displayOrder: { type: Number, min: 0, max: 10000, default: 0 },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    isActive: { type: Boolean, default: true, index: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    updatedBy: { type: contentEditorSchema, required: true },
  },
  { timestamps: true, strict: "throw" },
);

homepageSlideSchema.index({ status: 1, isActive: 1, displayOrder: 1 });

export type HomepageSlide = InferSchemaType<typeof homepageSlideSchema>;

export const HomepageSlideModel =
  (mongoose.models.HomepageSlide as mongoose.Model<HomepageSlide> | undefined) ??
  mongoose.model<HomepageSlide>("HomepageSlide", homepageSlideSchema);
