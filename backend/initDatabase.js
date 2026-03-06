const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

// Import all models to ensure they're registered
const User = require("./models/User");
const Admin = require("./models/Admin");
const Employee = require("./models/Employee");
const Test = require("./models/Test");
const Group = require("./models/Group");
const Notification = require("./models/Notification");
const QuestionBank = require("./models/QuestionBank");

const initDatabase = async () => {
    try {
        // Use MONGO_URI from .env or default to local MongoDB
        const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/proctorvision";
        
        console.log("Connecting to MongoDB...");
        await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log("✓ MongoDB Connected Successfully!");

        // Create collections by inserting a dummy document and then deleting it
        // This ensures collections exist even if empty
        console.log("\nCreating collections...");
        
        const collections = [
            { name: "users", model: User },
            { name: "admins", model: Admin },
            { name: "employees", model: Employee },
            { name: "tests", model: Test },
            { name: "groups", model: Group },
            { name: "notifications", model: Notification },
            { name: "questionbanks", model: QuestionBank }
        ];

        for (const { name, model } of collections) {
            try {
                // Check if collection exists
                const collections = await mongoose.connection.db.listCollections({ name }).toArray();
                if (collections.length === 0) {
                    // Create collection by inserting and deleting a dummy document
                    const dummy = new model({});
                    await dummy.save();
                    await model.deleteOne({ _id: dummy._id });
                    console.log(`✓ Created collection: ${name}`);
                } else {
                    console.log(`✓ Collection already exists: ${name}`);
                }
            } catch (error) {
                console.log(`⚠ Collection ${name}: ${error.message}`);
            }
        }

        // Create default admin if it doesn't exist
        console.log("\nChecking for default admin...");
        const adminEmail = "admin@proctorvision.com";
        const adminPassword = "admin123";
        
        const existingAdmin = await Admin.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            const newAdmin = new Admin({ email: adminEmail, password: hashedPassword });
            await newAdmin.save();
            console.log(`✓ Default admin created!`);
            console.log(`  Email: ${adminEmail}`);
            console.log(`  Password: ${adminPassword}`);
        } else {
            console.log(`✓ Admin already exists`);
        }

        console.log("\n✅ Database initialization complete!");
        console.log("\nCollections created:");
        const allCollections = await mongoose.connection.db.listCollections().toArray();
        allCollections.forEach(col => {
            console.log(`  - ${col.name}`);
        });

        await mongoose.connection.close();
        console.log("\n✓ Connection closed.");
        process.exit(0);
    } catch (error) {
        console.error("\n❌ Error initializing database:", error.message);
        console.error("\nMake sure MongoDB is running on your machine.");
        console.error("You can start MongoDB with: mongod");
        console.error("Or use MongoDB Atlas connection string in .env file");
        process.exit(1);
    }
};

initDatabase();
