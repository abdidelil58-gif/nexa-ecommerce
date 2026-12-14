
import dotenv from "dotenv";
import mongoose from "mongoose";
import Customer from "./models/Customer.js";

dotenv.config();

async function migrateAdminRole() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!adminEmail) {
      throw new Error("ADMIN_EMAIL is not configured");
    }

    const admin = await Customer.findOneAndUpdate(
      { email: adminEmail },
      { $set: { role: "admin" } },
      { new: true }
    ).select("fullName email role");

    if (!admin) {
      throw new Error("Administrator account was not found");
    }

    console.log("Administrator role assigned successfully");
    console.log(admin);

  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

migrateAdminRole();
