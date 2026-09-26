import mongoose, { InferSchemaType, Schema } from "mongoose";

const adminUserSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    displayName: { type: String, required: true, trim: true, maxlength: 100 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["owner"], required: true, default: "owner" },
    isPrimaryOwner: { type: Boolean, required: true, default: false },
    isActive: { type: Boolean, required: true, default: true, index: true },
    invitationStatus: {
      type: String,
      enum: ["accepted", "pending", "cancelled"],
      required: true,
      default: "accepted",
    },
    mfaEnabled: { type: Boolean, required: true, default: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, strict: "throw" },
);

adminUserSchema.index(
  { isPrimaryOwner: 1 },
  { unique: true, partialFilterExpression: { isPrimaryOwner: true } },
);

export type AdminUser = InferSchemaType<typeof adminUserSchema>;

export const AdminUserModel =
  (mongoose.models.AdminUser as mongoose.Model<AdminUser> | undefined) ??
  mongoose.model<AdminUser>("AdminUser", adminUserSchema);
