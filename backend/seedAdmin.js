const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const seedAdmin = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error("MONGO_URI is missing in .env file");
            process.exit(1);
        }

        await mongoose.connect(mongoUri);
        console.log("MongoDB Connected");

        const email = "admin@proctorvision.com";
        const password = "admin123"; // Default password

        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            console.log("Admin already exists");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = new Admin({ email, password: hashedPassword });

        await newAdmin.save();
        console.log(`Admin created successfully!\nEmail: ${email}\nPassword: ${password}`);

        process.exit(0);
    } catch (error) {
        console.error("Error creating admin:", error);
        process.exit(1);
    }
};

seedAdmin();
