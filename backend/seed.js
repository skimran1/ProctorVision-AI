const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Admin = require("./models/Admin");

mongoose.connect("mongodb://localhost:27017/proctorvision")
    .then(() => console.log("MongoDB Connected for Seeding"))
    .catch(err => console.log(err));

const seedUsers = async () => {
    try {
        // Clear existing users and admins
        await User.deleteMany({});
        await Admin.deleteMany({});
        console.log("Existing users and admins cleared");

        const hashedPassword = await bcrypt.hash("123456", 10);

        const users = [
            { email: "hr@test.com", password: hashedPassword, role: "hr" },
            { email: "employee@test.com", password: hashedPassword, role: "employee" },
            { email: "candidate@test.com", password: hashedPassword, role: "candidate" }
        ];

        await User.insertMany(users);
        console.log("Seed users created successfully");

        // Seed Admin
        const adminUser = new Admin({ email: "admin@proctorvision.com", password: hashedPassword });
        await adminUser.save();
        console.log("Seed admin created successfully");

        mongoose.connection.close();
    } catch (error) {
        console.error("Error seeding users:", error);
        mongoose.connection.close();
    }
};

seedUsers();
