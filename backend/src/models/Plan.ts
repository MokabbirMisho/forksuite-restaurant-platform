import mongoose, { InferSchemaType, Schema } from "mongoose";

const planSchema = new Schema({
  key: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 240, default: "" },
  monthlyPriceCents: { type: Number, required: true, min: 0 },
  features: { type: [String], default: [] },
  isActive: { type: Boolean, default: true, index: true },
}, { timestamps: true, strict: "throw" });

export type Plan = InferSchemaType<typeof planSchema>;
export const PlanModel = (mongoose.models.Plan as mongoose.Model<Plan> | undefined) ?? mongoose.model<Plan>("Plan", planSchema);
