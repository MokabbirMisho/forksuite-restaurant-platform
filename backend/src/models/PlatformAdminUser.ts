import mongoose, { InferSchemaType, Schema } from "mongoose";

const platformAdminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    displayName: { type: String, required: true, trim: true, maxlength: 100 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["super_admin", "support_admin"], required: true, default: "super_admin" },
    isActive: { type: Boolean, required: true, default: true, index: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, strict: "throw" },
);

export type PlatformAdminUser = InferSchemaType<typeof platformAdminUserSchema>;

export const PlatformAdminUserModel =
  (mongoose.models.PlatformAdminUser as mongoose.Model<PlatformAdminUser> | undefined) ??
  mongoose.model<PlatformAdminUser>("PlatformAdminUser", platformAdminUserSchema);
