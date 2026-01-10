const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

const MONGO_URI = "mongodb://localhost:27017/proctorvision";

const createAdmin = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("MongoDB Connected");

        const email = "admin123@gmail.com";
        const plainPassword = "123456";

        // Check if admin exists
        const existingAdmin = await Admin.findOne({ email });

        const hashedPassword = await bcrypt.hash(plainPassword, 10);

        if (existingAdmin) {
            console.log("Admin user already exists. Updating password...");
            existingAdmin.password = hashedPassword;
            await existingAdmin.save();
            console.log("Admin password updated successfully.");
        } else {
            console.log("Creating new admin user...");
            const newAdmin = new Admin({
                email,
                password: hashedPassword
            });
            await newAdmin.save();
            console.log("Admin user created successfully.");
        }

        mongoose.connection.close();
    } catch (error) {
        console.error("Error creating/updating admin:", error);
        mongoose.connection.close();
        process.exit(1);
    }
};

createAdmin();
