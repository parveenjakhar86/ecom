const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

dotenv.config();

const sampleUsers = [
  { name: "Rahul Sharma", email: "rahul@example.com", isBlocked: false, password: "123456" },
  { name: "Neha Patel", email: "neha@example.com", isBlocked: false, password: "123456" },
  { name: "Amit Verma", email: "amit@example.com", isBlocked: false, password: "123456" },
  { name: "Priya Singh", email: "priya@example.com", isBlocked: true, password: "123456" },
  { name: "Karan Mehta", email: "karan@example.com", isBlocked: false, password: "123456" }
];

const run = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    for (const user of sampleUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      await User.updateOne(
        { email: user.email },
        {
          $set: {
            name: user.name,
            email: user.email,
            isBlocked: user.isBlocked,
            password: hashedPassword
          }
        },
        { upsert: true }
      );
    }

    const total = await User.countDocuments();
    console.log(`Seed complete. Total users in collection: ${total}`);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();