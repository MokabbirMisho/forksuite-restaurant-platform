import mongoose, { InferSchemaType, Schema } from "mongoose";

const contentEditorSchema = new Schema(
  {
    id: { type: String, required: true },
    displayName: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false },
);

const sliderSettingsSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    singletonKey: { type: String, required: true, default: "primary", select: false },
    isEnabled: { type: Boolean, default: true },
    updatedBy: { type: contentEditorSchema, required: true },
  },
  { timestamps: true, strict: "throw" },
);

export type SliderSettings = InferSchemaType<typeof sliderSettingsSchema>;

export const SliderSettingsModel =
  (mongoose.models.SliderSettings as mongoose.Model<SliderSettings> | undefined) ??
  mongoose.model<SliderSettings>("SliderSettings", sliderSettingsSchema);
