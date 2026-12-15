
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const seedUsers = async () => {
  try {
    const users = [
      {
        name: "MediCore Administrator",
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: "Admin"
      },
      {
        name: "MediCore Reception",
        email: process.env.RECEPTION_EMAIL,
        password: process.env.RECEPTION_PASSWORD,
        role: "Reception"
      }
    ];

    for (const userData of users) {
      if (!userData.email || !userData.password) {
        throw new Error(
          "Please configure all demo user credentials in server/.env"
        );
      }

      if (userData.password.length < 8) {
        throw new Error("Demo passwords must be at least 8 characters");
      }

      const email = userData.email.trim().toLowerCase();

      const existingUser = await User.findOne({ email });

      if (existingUser) {
        console.log(`User already exists: ${email}`);
        continue;
      }

      await User.create({
        ...userData,
        email,
        isActive: true
      });

      console.log(`Created ${userData.role}: ${email}`);
    }

    console.log("Demo users seed completed successfully.");
  } catch (error) {
    console.error("Seed Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

const runSeed = async () => {
  await connectDB();
  await seedUsers();
};

runSeed();
