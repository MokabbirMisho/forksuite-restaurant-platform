import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true },
    en: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const productOptionSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    name: { type: localizedTextSchema, required: true },
    priceDeltaCents: { type: Number, required: true, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    name: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    imageUrl: { type: String, trim: true, default: "" },
    basePriceCents: { type: Number, required: true, min: 0 },
    badges: { type: [localizedTextSchema], default: [] },
    visualTone: {
      type: String,
      enum: ["ember", "olive", "sand", "ink"],
      default: "sand",
    },
    sizes: { type: [productOptionSchema], default: [] },
    extras: { type: [productOptionSchema], default: [] },
    ingredients: { type: [localizedTextSchema], default: [] },
    allergens: { type: [localizedTextSchema], default: [] },
    additives: { type: [localizedTextSchema], default: [] },
    dietaryLabels: {
      type: [
        {
          type: String,
          enum: ["vegetarian", "vegan", "halal", "gluten-free", "spicy"],
        },
      ],
      default: [],
    },
    displayOrder: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true, strict: "throw" },
);

productSchema.index({ categoryId: 1, isActive: 1, displayOrder: 1 });

export type Product = InferSchemaType<typeof productSchema>;

export const ProductModel =
  (mongoose.models.Product as mongoose.Model<Product> | undefined) ??
  mongoose.model<Product>("Product", productSchema);
