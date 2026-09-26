import { config } from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectToDatabase } from "../src/lib/mongodb";
import { PlatformAdminSessionModel } from "../src/models/PlatformAdminSession";
import { PlatformAdminUserModel } from "../src/models/PlatformAdminUser";

config({ path: [".env.local", ".env"], quiet: true });

async function createPlatformAdmin() {
  const email = process.env.PLATFORM_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.PLATFORM_ADMIN_PASSWORD;
  const displayName = process.env.PLATFORM_ADMIN_NAME?.trim() || "ForkSuite Super Admin";
  if (!email || !password) throw new Error("Set PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD first.");
  if (password.length < 8) throw new Error("PLATFORM_ADMIN_PASSWORD must contain at least 8 characters.");

  await connectToDatabase();
  const user = await PlatformAdminUserModel.findOneAndUpdate(
    { email },
    { $set: { email, displayName, passwordHash: await bcrypt.hash(password, 12), role: "super_admin", isActive: true } },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
  await PlatformAdminSessionModel.deleteMany({ userId: user._id });
  console.log(`Platform admin account ready: ${user.email}. Existing sessions were revoked.`);
}

createPlatformAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Platform admin creation failed.");
  process.exitCode = 1;
}).finally(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });
