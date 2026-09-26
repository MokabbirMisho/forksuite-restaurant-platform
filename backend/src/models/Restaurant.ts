import mongoose, { InferSchemaType, Schema } from "mongoose";

const localizedTextSchema = new Schema(
  {
    de: { type: String, required: true, trim: true },
    en: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const openingHoursSchema = new Schema(
  {
    day: { type: String, required: true, enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] },
    isClosed: { type: Boolean, default: false },
    opensAt: { type: String, trim: true, default: "", match: /^$|^(?:[01]\d|2[0-3]):[0-5]\d$/ },
    closesAt: { type: String, trim: true, default: "", match: /^$|^(?:[01]\d|2[0-3]):[0-5]\d$/ },
  },
  { _id: false },
);

const restaurantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    lifecycle: {
      status: { type: String, enum: ["onboarding", "active", "suspended", "archived"], default: "onboarding", index: true },
      onboardingStep: { type: Number, min: 0, max: 7, default: 0 },
      onboardingCompletedAt: { type: Date },
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    tagline: { type: localizedTextSchema, required: true },
    logoUrl: { type: String, trim: true, default: "" },
    defaultLocale: { type: String, enum: ["de", "en"], default: "de" },
    enabledLocales: {
      type: [{ type: String, enum: ["de", "en"] }],
      default: ["de", "en"],
    },
    currency: { type: String, enum: ["EUR"], default: "EUR" },
    contact: {
      email: { type: String, lowercase: true, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
      street: { type: String, trim: true, default: "" },
      postalCode: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      countryCode: { type: String, uppercase: true, default: "DE" },
    },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: {
        type: [Number],
        validate: {
          validator: (value: number[]) => value.length === 0 || value.length === 2,
          message: "Coordinates must be [longitude, latitude].",
        },
        default: [],
      },
    },
    openingHours: {
      type: [openingHoursSchema],
      default: [],
    },
    contactSection: {
      eyebrow: { type: localizedTextSchema, required: true, default: { de: "Kontakt", en: "Contact" } },
      heading: { type: localizedTextSchema, required: true, default: { de: "Besuchen Sie uns", en: "Come visit us" } },
      description: { type: localizedTextSchema, required: true, default: { de: "Wir freuen uns auf Ihren Besuch.", en: "We look forward to welcoming you." } },
      isVisible: { type: Boolean, default: true },
      showMap: { type: Boolean, default: true },
      mapZoom: { type: Number, min: 10, max: 18, default: 15 },
    },
    settingsUpdatedBy: {
      id: { type: String, default: "system" },
      displayName: { type: String, trim: true, maxlength: 100, default: "System" },
    },
    ordering: {
      onlineOrderingEnabled: { type: Boolean, default: true },
      delivery: {
        enabled: { type: Boolean, default: true },
        radiusKm: { type: Number, min: 0, default: 5 },
        flatFeeCents: { type: Number, min: 0, default: 300 },
        minimumOrderCents: { type: Number, min: 0, default: 0 },
      },
      pickup: {
        enabled: { type: Boolean, default: true },
      },
      allowAsap: { type: Boolean, default: true },
      allowScheduled: { type: Boolean, default: true },
      autoAcceptOrders: { type: Boolean, default: true },
    },
    payments: {
      cashEnabled: { type: Boolean, default: true },
      cardEnabled: { type: Boolean, default: false },
      paypalEnabled: { type: Boolean, default: false },
    },
    theme: {
      primaryColor: { type: String, default: "#e15b2a" },
      accentColor: { type: String, default: "#f2b84b" },
      inkColor: { type: String, default: "#1f2722" },
      backgroundColor: { type: String, default: "#f6f1e8" },
    },
    features: {
      customerAccounts: { type: Boolean, default: false },
      printerIntegration: { type: Boolean, default: false },
      smsNotifications: { type: Boolean, default: false },
      whatsappNotifications: { type: Boolean, default: false },
    },
  },
  { timestamps: true, strict: "throw" },
);

restaurantSchema.index({ location: "2dsphere" }, { sparse: true });

export type Restaurant = InferSchemaType<typeof restaurantSchema>;

export const RestaurantModel =
  (mongoose.models.Restaurant as mongoose.Model<Restaurant> | undefined) ??
  mongoose.model<Restaurant>("Restaurant", restaurantSchema);
