import mongoose, { InferSchemaType, Schema } from "mongoose";

const platformActivityLogSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, ref: "PlatformAdminUser", required: true, index: true },
  action: { type: String, required: true, trim: true, maxlength: 80 },
  resourceType: { type: String, required: true, trim: true, maxlength: 50 },
  resourceId: { type: String, trim: true, default: "" },
  summary: { type: String, required: true, trim: true, maxlength: 240 },
}, { timestamps: true, strict: "throw" });
platformActivityLogSchema.index({ createdAt: -1 });
export type PlatformActivityLog = InferSchemaType<typeof platformActivityLogSchema>;
export const PlatformActivityLogModel = (mongoose.models.PlatformActivityLog as mongoose.Model<PlatformActivityLog> | undefined) ?? mongoose.model<PlatformActivityLog>("PlatformActivityLog", platformActivityLogSchema);
