const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['hr', 'employee', 'candidate'],
        default: 'candidate'
    },
    // Invitation / verification flow
    isVerified: { type: Boolean, default: false },
    inviteToken: { type: String },
    inviteTokenExpires: { type: Date },
    // Password reset flow
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
