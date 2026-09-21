import mongoose, { InferSchemaType, Schema } from "mongoose";

const adminSessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      required: true,
      index: true,
    },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true, strict: "throw" },
);

adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AdminSession = InferSchemaType<typeof adminSessionSchema>;

export const AdminSessionModel =
  (mongoose.models.AdminSession as mongoose.Model<AdminSession> | undefined) ??
  mongoose.model<AdminSession>("AdminSession", adminSessionSchema);
