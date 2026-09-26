import { config } from "dotenv";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/mongodb";
import { RestaurantModel } from "../src/models/Restaurant";
import { AdminUserModel } from "../src/models/AdminUser";
import { CategoryModel } from "../src/models/Category";
import { ProductModel } from "../src/models/Product";
import { OrderModel } from "../src/models/Order";

config({ path: [".env.local", ".env"], quiet: true });

async function migrate() {
  const slug = process.env.TENANT_MIGRATION_SLUG?.trim().toLowerCase() || "ember-and-oak";
  await connectToDatabase();
  const restaurant = await RestaurantModel.findOne({ slug }).select("_id name");
  if (!restaurant) throw new Error(`Restaurant with slug '${slug}' was not found.`);
  const filter = { $or: [{ restaurantId: { $exists: false } }, { restaurantId: null }] };
  const [categories, products, orders, admins] = await Promise.all([
    CategoryModel.updateMany(filter, { $set: { restaurantId: restaurant._id } }),
    ProductModel.updateMany(filter, { $set: { restaurantId: restaurant._id } }),
    OrderModel.updateMany(filter, { $set: { restaurantId: restaurant._id } }),
    AdminUserModel.updateMany({ $or: [{ restaurantId: { $exists: false } }, { restaurantId: null }], role: "owner" }, { $set: { restaurantId: restaurant._id } }),
  ]);
  console.log(`Tenant migration complete for ${restaurant.name}: categories=${categories.modifiedCount}, products=${products.modifiedCount}, orders=${orders.modifiedCount}, admins=${admins.modifiedCount}`);
}

migrate().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "Tenant migration failed."); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });
