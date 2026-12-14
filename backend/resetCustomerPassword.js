
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import Customer from "./models/Customer.js";

dotenv.config();

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const customer = await Customer.findOne({
      fullName: "Test Customerdelil"
    });

    if (!customer) {
      console.log("Customer not found.");
      return;
    }

    const newPassword = crypto.randomBytes(12).toString("base64url");
    customer.password = await bcrypt.hash(newPassword, 12);

    await customer.save();

    console.log("Password reset successfully!");
    console.log("Account:", customer.fullName);
    console.log("Email:", customer.email);
    console.log("New temporary password:", newPassword);
  } catch (error) {
    console.error("Password reset failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

resetPassword();
