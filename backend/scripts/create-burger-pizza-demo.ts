import { config } from "dotenv";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/mongodb";
import { RestaurantModel } from "../src/models/Restaurant";
import { SubscriptionModel } from "../src/models/Subscription";
import { CategoryModel } from "../src/models/Category";
import { ProductModel } from "../src/models/Product";

config({ path: [".env.local", ".env"], quiet: true });

async function seed() {
  await connectToDatabase();
  const restaurant = await RestaurantModel.findOneAndUpdate(
    { slug: "urban-burger-pizza" },
    { $set: { name: "Urban Burger & Pizza", tagline: { de: "Burger und Pizza in Dortmund", en: "Burgers and pizza in Dortmund" }, contact: { email: "hello@urban-burger-pizza.demo", phone: "+49 231 555 0199", street: "Westenhellweg 42", postalCode: "44137", city: "Dortmund", countryCode: "DE" }, location: { type: "Point", coordinates: [7.4653, 51.5136] }, lifecycle: { status: "onboarding", onboardingStep: 3 }, ordering: { onlineOrderingEnabled: true, delivery: { enabled: true, radiusKm: 8, flatFeeCents: 300, minimumOrderCents: 1500 }, pickup: { enabled: true }, allowAsap: true, allowScheduled: true, autoAcceptOrders: true } }, $setOnInsert: { slug: "urban-burger-pizza", defaultLocale: "de", enabledLocales: ["de", "en"], currency: "EUR" } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true },
  );
  const categories = [
    { slug: "burgers", name: { de: "Burger", en: "Burgers" }, displayOrder: 1 },
    { slug: "pizzas", name: { de: "Pizza", en: "Pizzas" }, displayOrder: 2 },
  ];
  const categoryIds = new Map<string, mongoose.Types.ObjectId>();
  for (const category of categories) { const saved = await CategoryModel.findOneAndUpdate({ restaurantId: restaurant._id, slug: category.slug }, { $set: { ...category, restaurantId: restaurant._id, isActive: true } }, { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true }); categoryIds.set(category.slug, saved._id); }
  const products = [
    { slug: "classic-beef-burger", category: "burgers", name: { de: "Classic Beef Burger", en: "Classic Beef Burger" }, description: { de: "Rindfleisch, Salat, Tomate und Sauce.", en: "Beef patty, lettuce, tomato and house sauce." }, imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%23b95b35'/%3E%3Cellipse cx='400' cy='350' rx='235' ry='42' fill='%2332140f' opacity='.3'/%3E%3Cpath d='M180 270h440l-18 78H198z' fill='%234a1f16'/%3E%3Cpath d='M190 240h420v40H190z' fill='%23f4d06f'/%3E%3Cpath d='M170 200c12-76 76-108 230-108s218 32 230 108z' fill='%23e8a14d'/%3E%3C/svg%3E", basePriceCents: 950 },
    { slug: "crispy-chicken-burger", category: "burgers", name: { de: "Crispy Chicken Burger", en: "Crispy Chicken Burger" }, description: { de: "Knuspriges Hähnchen mit Salat und Mayo.", en: "Crispy chicken with lettuce and mayo." }, imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%23d8893f'/%3E%3Cellipse cx='400' cy='350' rx='235' ry='42' fill='%2332140f' opacity='.3'/%3E%3Cpath d='M180 270h440l-18 78H198z' fill='%23f5d27a'/%3E%3Cpath d='M190 240h420v40H190z' fill='%2373a956'/%3E%3Cpath d='M170 200c12-76 76-108 230-108s218 32 230 108z' fill='%23f0b85c'/%3E%3C/svg%3E", basePriceCents: 890 },
    { slug: "margherita-pizza", category: "pizzas", name: { de: "Pizza Margherita", en: "Margherita Pizza" }, description: { de: "Tomate, Mozzarella und Basilikum.", en: "Tomato, mozzarella and basil." }, imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%23bb3a24'/%3E%3Ccircle cx='400' cy='250' r='180' fill='%23e7a44c'/%3E%3Ccircle cx='400' cy='250' r='150' fill='%23f3d37b'/%3E%3Ccircle cx='320' cy='200' r='20' fill='%23c83e2c'/%3E%3Ccircle cx='470' cy='230' r='20' fill='%23c83e2c'/%3E%3Ccircle cx='390' cy='320' r='20' fill='%23c83e2c'/%3E%3C/svg%3E", basePriceCents: 850 },
    { slug: "pepperoni-pizza", category: "pizzas", name: { de: "Pizza Pepperoni", en: "Pepperoni Pizza" }, description: { de: "Tomate, Mozzarella und Pepperoni.", en: "Tomato, mozzarella and pepperoni." }, imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%238e3027'/%3E%3Ccircle cx='400' cy='250' r='180' fill='%23d99345'/%3E%3Ccircle cx='400' cy='250' r='150' fill='%23f6d77d'/%3E%3Cg fill='%23b73528'%3E%3Ccircle cx='315' cy='185' r='22'/%3E%3Ccircle cx='460' cy='190' r='22'/%3E%3Ccircle cx='390' cy='270' r='22'/%3E%3Ccircle cx='480' cy='315' r='22'/%3E%3C/g%3E%3C/svg%3E", basePriceCents: 990 },
  ];
  for (const product of products) { const { category, ...data } = product; await ProductModel.findOneAndUpdate({ restaurantId: restaurant._id, slug: product.slug }, { $set: { ...data, categoryId: categoryIds.get(category), restaurantId: restaurant._id, isActive: true, isAvailable: true } }, { upsert: true, setDefaultsOnInsert: true, runValidators: true }); }
  const now = new Date(); await SubscriptionModel.findOneAndUpdate({ restaurantId: restaurant._id }, { $set: { planKey: "starter", status: "trial", monthlyPriceCents: 4900, startedAt: now, trialEndsAt: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000) } }, { upsert: true, setDefaultsOnInsert: true, runValidators: true });
  console.log(`Demo tenant ready: ${restaurant.name} (${restaurant.slug}) in Dortmund`);
}

seed().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "Demo tenant creation failed."); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });
