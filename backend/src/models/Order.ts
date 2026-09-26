import mongoose, { InferSchemaType, Schema } from "mongoose";

export const orderStatuses = [
  "payment_pending",
  "payment_successful",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
  "picked_up",
  "delivered",
  "payment_failed",
  "payment_review",
  "cancelled",
  "refund_pending",
  "refunded",
] as const;

const orderOptionSnapshotSchema = new Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    priceDeltaCents: { type: Number, required: true },
  },
  { _id: false },
);

const orderItemSnapshotSchema = new Schema(
  {
    sourceProductId: { type: Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: true },
    unitPriceCents: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    options: { type: [orderOptionSnapshotSchema], default: [] },
    note: { type: String, maxlength: 250, default: "" },
    lineTotalCents: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const statusHistorySchema = new Schema(
  {
    status: { type: String, enum: orderStatuses, required: true },
    at: { type: Date, required: true, default: Date.now },
    note: { type: String, maxlength: 250, default: "" },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    orderNumber: { type: String, required: true, unique: true, index: true },
    trackingTokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
      select: false,
    },
    locale: { type: String, enum: ["de", "en"], required: true },
    status: {
      type: String,
      enum: orderStatuses,
      required: true,
      default: "accepted",
      index: true,
    },
    customer: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    fulfilment: {
      type: { type: String, enum: ["delivery", "pickup"], required: true },
      timing: { type: String, enum: ["asap", "scheduled"], required: true },
      scheduledFor: { type: Date },
      address: {
        street: { type: String, trim: true },
        postalCode: { type: String, trim: true },
        city: { type: String, trim: true },
        additionalInfo: { type: String, trim: true, maxlength: 250 },
        coordinates: {
          type: [Number],
          validate: {
            validator: (value: number[]) => value.length === 0 || value.length === 2,
            message: "Coordinates must be [longitude, latitude].",
          },
          default: [],
        },
        distanceKm: { type: Number, min: 0 },
        validatedAt: { type: Date },
      },
    },
    items: {
      type: [orderItemSnapshotSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) => items.length > 0,
        message: "An order requires at least one item.",
      },
      immutable: true,
    },
    pricing: {
      type: {
        currency: { type: String, enum: ["EUR"], default: "EUR" },
        itemsSubtotalCents: { type: Number, required: true, min: 0 },
        discountCents: { type: Number, required: true, min: 0, default: 0 },
        deliveryFeeCents: { type: Number, required: true, min: 0, default: 0 },
        tipCents: { type: Number, required: true, min: 0, default: 0 },
        totalCents: { type: Number, required: true, min: 0 },
      },
      required: true,
      immutable: true,
    },
    payment: {
      method: { type: String, enum: ["cash", "card", "paypal"], required: true },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refund_pending", "refunded"],
        required: true,
        default: "pending",
      },
      providerReference: { type: String, trim: true, default: "" },
    },
    legal: {
      termsVersion: { type: String, required: true },
      cancellationPolicyVersion: { type: String, required: true },
      privacyVersion: { type: String, required: true },
      acceptedAt: { type: Date, required: true },
      checkoutLanguage: { type: String, enum: ["de", "en"], required: true },
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true, strict: "throw" },
);

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "customer.email": 1, createdAt: -1 });
orderSchema.index({ "fulfilment.scheduledFor": 1 }, { sparse: true });

export type Order = InferSchemaType<typeof orderSchema>;

export const OrderModel =
  (mongoose.models.Order as mongoose.Model<Order> | undefined) ??
  mongoose.model<Order>("Order", orderSchema);
