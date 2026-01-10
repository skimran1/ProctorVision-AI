const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

// This function checks for an admin and creates one if missing
const createDefaultAdmin = async () => {
    try {
        const email = "admin@proctorvision.com";
        const password = "admin123";

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            console.log("Admin account check: Exists.");
            return;
        }

        // Create new admin
        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = new Admin({ email, password: hashedPassword });

        await newAdmin.save();
        console.log(`SUCCESS: Admin created automatically!\nEmail: ${email}\nPassword: ${password}`);
    } catch (error) {
        console.error("Error creating default admin:", error);
    }
};

module.exports = createDefaultAdmin;
