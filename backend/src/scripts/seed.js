import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const email = "admin@crm.com";
const password = "Admin@123";

const existing = await User.findOne({ email });

if (!existing) {
  await User.create({
    name: "Admin",
    email,
    password: await bcrypt.hash(password, 12)
  });
  console.log("Admin account created");
} else {
  console.log("Admin account already exists");
}

await mongoose.disconnect();
