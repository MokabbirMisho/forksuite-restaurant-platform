import mongoose, { InferSchemaType, Schema } from "mongoose";

const platformAdminSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "PlatformAdminUser", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true, strict: "throw" },
);

platformAdminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type PlatformAdminSession = InferSchemaType<typeof platformAdminSessionSchema>;

export const PlatformAdminSessionModel =
  (mongoose.models.PlatformAdminSession as mongoose.Model<PlatformAdminSession> | undefined) ??
  mongoose.model<PlatformAdminSession>("PlatformAdminSession", platformAdminSessionSchema);
