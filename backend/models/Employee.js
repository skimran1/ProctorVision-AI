const mongoose = require("mongoose");

const EmployeeSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    employeeId: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    designation: { type: String, required: true },
    roleType: { type: String, required: true },
    joiningDate: { type: Date, required: true },
    workLocation: { type: String },
    gender: { type: String },
    address: { type: String },
    systemRole: { type: String, required: true }, // 'hr', 'employee', etc.
    emergencyContact: {
        name: String,
        number: String
    },
    profilePhoto: { type: String } // Path to file
}, { timestamps: true });

module.exports = mongoose.model("Employee", EmployeeSchema);
