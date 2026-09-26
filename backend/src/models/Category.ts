import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true },
    en: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const categorySchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    name: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    imageUrl: { type: String, trim: true, default: "" },
    displayOrder: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true, strict: "throw" },
);

categorySchema.index({ isActive: 1, displayOrder: 1 });

export type Category = InferSchemaType<typeof categorySchema>;

export const CategoryModel =
  (mongoose.models.Category as mongoose.Model<Category> | undefined) ??
  mongoose.model<Category>("Category", categorySchema);
