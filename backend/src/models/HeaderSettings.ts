import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true, maxlength: 80 },
    en: { type: String, default: "", trim: true, maxlength: 80 },
  },
  { _id: false },
);

const navigationItemSchema = new Schema(
  {
    key: { type: String, required: true, trim: true, lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    label: { type: localizedTextSchema, required: true },
    url: { type: String, required: true, trim: true, maxlength: 1000 },
    displayOrder: { type: Number, min: 0, max: 10000, default: 0 },
    isActive: { type: Boolean, default: true },
    showDesktop: { type: Boolean, default: true },
    showMobile: { type: Boolean, default: true },
    isRequired: { type: Boolean, default: false },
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

const headerSettingsSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    singletonKey: { type: String, required: true, default: "primary", select: false },
    displayName: { type: String, required: true, trim: true, maxlength: 120 },
    logoUrl: { type: String, trim: true, maxlength: 1000, default: "" },
    locationLabel: { type: String, trim: true, maxlength: 80, default: "Berlin" },
    navigationItems: { type: [navigationItemSchema], default: [] },
    orderButton: {
      label: { type: localizedTextSchema, required: true },
      isVisible: { type: Boolean, default: true },
    },
    languageSwitcherVisible: { type: Boolean, default: true },
    phoneShortcutVisible: { type: Boolean, default: false },
    updatedBy: { type: contentEditorSchema, required: true },
  },
  { timestamps: true, strict: "throw" },
);

export type HeaderSettings = InferSchemaType<typeof headerSettingsSchema>;

export const HeaderSettingsModel =
  (mongoose.models.HeaderSettings as mongoose.Model<HeaderSettings> | undefined) ??
  mongoose.model<HeaderSettings>("HeaderSettings", headerSettingsSchema);
