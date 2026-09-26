import mongoose, { InferSchemaType, Schema } from "mongoose";

const subscriptionSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, unique: true, index: true },
    planKey: { type: String, required: true, trim: true, maxlength: 40 },
    status: { type: String, enum: ["trial", "active", "past_due", "cancelled", "expired"], required: true, default: "trial", index: true },
    currency: { type: String, enum: ["EUR"], required: true, default: "EUR" },
    monthlyPriceCents: { type: Number, required: true, min: 0 },
    startedAt: { type: Date, required: true, default: Date.now },
    trialEndsAt: { type: Date },
    renewsAt: { type: Date },
    cancelledAt: { type: Date },
  },
  { timestamps: true, strict: "throw" },
);

export type Subscription = InferSchemaType<typeof subscriptionSchema>;

export const SubscriptionModel =
  (mongoose.models.Subscription as mongoose.Model<Subscription> | undefined) ??
  mongoose.model<Subscription>("Subscription", subscriptionSchema);
