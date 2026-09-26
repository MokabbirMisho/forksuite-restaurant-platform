import { config } from "dotenv";
import mongoose from "mongoose";

import { connectToDatabase } from "../src/lib/mongodb";
import { CategoryModel } from "../src/models/Category";
import { ProductModel } from "../src/models/Product";
import { RestaurantModel } from "../src/models/Restaurant";
import { NewsTickerMessageModel } from "../src/models/NewsTickerMessage";
import { HeaderSettingsModel } from "../src/models/HeaderSettings";
import { defaultHeaderSettings } from "../src/services/header";
import { HomepageSlideModel } from "../src/models/HomepageSlide";
import { SliderSettingsModel } from "../src/models/SliderSettings";
import { AboutContentModel } from "../src/models/AboutContent";
import { defaultAboutPayload } from "../src/services/about";
import { OrderSectionContentModel } from "../src/models/OrderSectionContent";
import { defaultOrderSectionPayload } from "../src/services/order-section";
import { GalleryContentModel } from "../src/models/GalleryContent";
import { defaultGalleryPayload } from "../src/services/gallery";
import { TestimonialsContentModel } from "../src/models/TestimonialsContent";
import { defaultTestimonialsPayload } from "../src/services/testimonials";
import { defaultContactContent, defaultOpeningHours } from "../src/services/contact";
import { demoCategories, demoHomepageSlides, demoNewsTickerMessages, demoProducts, demoRestaurant } from "../src/seed/demo-data";

config({ path: [".env.local", ".env"], quiet: true });

const dietaryLabelByBadge: Record<string, "vegetarian" | "vegan"> = {
  Vegetarian: "vegetarian",
  Vegan: "vegan",
};

function demoImageForProduct(id: string, tone: string) {
  const colors = tone === "olive" ? ["#56734b", "#d9c27a"] : tone === "ink" ? ["#28333a", "#e39a48"] : tone === "sand" ? ["#d9a45a", "#7b4930"] : ["#b95b35", "#f4d06f"];
  const bowl = id.includes("bowl");
  const svg = bowl
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="${colors[0]}"/><ellipse cx="400" cy="280" rx="190" ry="120" fill="${colors[1]}"/><path d="M210 280h380c-20 120-360 120-380 0z" fill="#f3e3ad"/><circle cx="330" cy="250" r="26" fill="#6b9b54"/><circle cx="430" cy="300" r="26" fill="#d06a43"/><circle cx="510" cy="240" r="24" fill="#81a94f"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="${colors[0]}"/><ellipse cx="400" cy="350" rx="235" ry="42" fill="#32140f" opacity=".3"/><path d="M180 270h440l-18 78H198z" fill="#4a1f16"/><path d="M190 240h420v40H190z" fill="${colors[1]}"/><path d="M170 200c12-76 76-108 230-108s218 32 230 108z" fill="#e8a14d"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is missing. Copy backend/.env.example to backend/.env.local and add the restaurant database URI.",
    );
  }

  await connectToDatabase();

  await RestaurantModel.findOneAndUpdate(
    { slug: demoRestaurant.slug },
    {
      $set: {
        name: demoRestaurant.name,
        tagline: demoRestaurant.tagline,
        defaultLocale: "de",
        enabledLocales: ["de", "en"],
        currency: "EUR",
        contact: {
          email: demoRestaurant.email,
          phone: demoRestaurant.phone,
          street: "Kastanienallee 42",
          postalCode: "10119",
          city: "Berlin",
          countryCode: "DE",
        },
        ordering: {
          onlineOrderingEnabled: true,
          delivery: {
            enabled: true,
            radiusKm: 5,
            flatFeeCents: demoRestaurant.deliveryFeeCents,
            minimumOrderCents: demoRestaurant.minimumDeliveryCents,
          },
          pickup: { enabled: true },
          allowAsap: true,
          allowScheduled: true,
          autoAcceptOrders: true,
        },
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  await RestaurantModel.updateOne(
    { slug: demoRestaurant.slug, openingHours: { $exists: false } },
    { $set: { openingHours: defaultOpeningHours } },
  );
  await RestaurantModel.updateOne(
    { slug: demoRestaurant.slug, contactSection: { $exists: false } },
    { $set: { contactSection: defaultContactContent } },
  );
  await RestaurantModel.updateOne(
    { slug: demoRestaurant.slug, "location.coordinates.0": { $exists: false } },
    { $set: { location: { type: "Point", coordinates: [13.405, 52.52] } } },
  );
  await RestaurantModel.updateOne(
    { slug: demoRestaurant.slug, payments: { $exists: false } },
    { $set: { payments: { cashEnabled: true, cardEnabled: false, paypalEnabled: false } } },
  );

  const categoryIds = new Map<string, mongoose.Types.ObjectId>();

  for (const [displayOrder, category] of demoCategories.entries()) {
    const savedCategory = await CategoryModel.findOneAndUpdate(
      { slug: category.id },
      { $set: { name: category.name, displayOrder, isActive: true } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
    categoryIds.set(category.id, savedCategory._id);
  }

  for (const [displayOrder, product] of demoProducts.entries()) {
    const categoryId = categoryIds.get(product.categoryId);
    if (!categoryId) throw new Error(`Missing category for product ${product.id}.`);

    const dietaryLabels = product.badges.flatMap((badge) => {
      const label = dietaryLabelByBadge[badge.en];
      return label ? [label] : [];
    });

    await ProductModel.findOneAndUpdate(
      { slug: product.id },
      {
        $set: {
          categoryId,
          name: product.name,
          description: product.description,
          basePriceCents: product.priceCents,
          badges: product.badges,
          visualTone: product.tone,
          imageUrl: demoImageForProduct(product.id, product.tone),
          dietaryLabels,
          displayOrder,
          isActive: true,
          isAvailable: product.available,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  for (const message of demoNewsTickerMessages) {
    await NewsTickerMessageModel.findOneAndUpdate(
      { seedKey: message.seedKey },
      {
        $setOnInsert: {
          ...message,
          startsAt: null,
          endsAt: null,
          updatedBy: { id: "seed", displayName: "ForkSuite Demo" },
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  await HeaderSettingsModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        ...defaultHeaderSettings,
        updatedBy: { id: "seed", displayName: "ForkSuite Demo" },
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  await SliderSettingsModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary", isEnabled: true, updatedBy: { id: "seed", displayName: "ForkSuite Demo" } } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );

  for (const slide of demoHomepageSlides) {
    await HomepageSlideModel.findOneAndUpdate(
      { seedKey: slide.seedKey },
      {
        $setOnInsert: {
          ...slide,
          startsAt: null,
          endsAt: null,
          updatedBy: { id: "seed", displayName: "ForkSuite Demo" },
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
    );
  }

  await AboutContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        draft: defaultAboutPayload,
        published: defaultAboutPayload,
        hasUnpublishedChanges: false,
        publishedAt: new Date(),
        publishedBy: { id: "seed", displayName: "ForkSuite Demo" },
        updatedBy: { id: "seed", displayName: "ForkSuite Demo" },
        revisions: [],
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );

  await OrderSectionContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        draft: defaultOrderSectionPayload,
        published: defaultOrderSectionPayload,
        hasUnpublishedChanges: false,
        publishedAt: new Date(),
        publishedBy: { id: "seed", displayName: "ForkSuite Demo" },
        updatedBy: { id: "seed", displayName: "ForkSuite Demo" },
        revisions: [],
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );

  await GalleryContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        draft: defaultGalleryPayload,
        published: defaultGalleryPayload,
        hasUnpublishedChanges: false,
        publishedAt: new Date(),
        publishedBy: { id: "seed", displayName: "ForkSuite Demo" },
        updatedBy: { id: "seed", displayName: "ForkSuite Demo" },
        revisions: [],
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );

  await TestimonialsContentModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary", draft: defaultTestimonialsPayload, published: defaultTestimonialsPayload, hasUnpublishedChanges: false, publishedAt: new Date(), publishedBy: { id: "seed", displayName: "ForkSuite Demo" }, updatedBy: { id: "seed", displayName: "ForkSuite Demo" }, revisions: [] } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );

  console.log(
    `Seed complete: 1 restaurant with Contact, Hours and Location, ${demoCategories.length} categories, ${demoProducts.length} products, ${demoNewsTickerMessages.length} ticker message, 1 header configuration, ${demoHomepageSlides.length} homepage slide, 1 About Us document, 1 Order Section document, 1 Gallery document, 1 Testimonials document.`,
  );
}

seed()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Database seed failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
