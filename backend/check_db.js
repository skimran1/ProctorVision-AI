const mongoose = require("mongoose");
const User = require("./models/User");

mongoose.connect("mongodb://localhost:27017/proctorvision")
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.log(err));

const checkUsers = async () => {
    try {
        const users = await User.find({}, 'email role');
        console.log("\n--- Current Users in Database ---");
        users.forEach(user => {
            console.log(`Email: ${user.email} | Role: ${user.role}`);
        });
        console.log("---------------------------------\n");
        mongoose.connection.close();
    } catch (error) {
        console.error("Error fetching users:", error);
        mongoose.connection.close();
    }
};

checkUsers();
