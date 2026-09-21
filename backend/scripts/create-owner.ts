import { config } from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectToDatabase } from "../src/lib/mongodb";
import { AdminSessionModel } from "../src/models/AdminSession";
import { AdminUserModel } from "../src/models/AdminUser";

config({ path: [".env.local", ".env"], quiet: true });

async function createOwner() {
  const email = process.env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_OWNER_PASSWORD;
  const displayName = process.env.ADMIN_OWNER_NAME?.trim() || "Restaurant Owner";

  if (!email || !password) {
    throw new Error("Set ADMIN_OWNER_EMAIL and ADMIN_OWNER_PASSWORD in backend/.env.local first.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_OWNER_PASSWORD must contain at least 12 characters.");
  }

  await connectToDatabase();
  const passwordHash = await bcrypt.hash(password, 12);
  const hasPrimaryOwner = await AdminUserModel.exists({ isPrimaryOwner: true });
  const owner = await AdminUserModel.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        displayName,
        passwordHash,
        role: "owner",
        isActive: true,
        invitationStatus: "accepted",
      },
      $setOnInsert: { isPrimaryOwner: !hasPrimaryOwner, mfaEnabled: false },
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
  );
  await AdminSessionModel.deleteMany({ userId: owner._id });
  console.log(`Owner account ready: ${owner.email}. Existing sessions were revoked.`);
}

createOwner()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Owner creation failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
