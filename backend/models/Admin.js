const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    twoFactorSecret: { type: String }, // TOTP secret for 2FA
    twoFactorEnabled: { type: Boolean, default: false }, // Whether 2FA is enabled
    backupCodes: [{ type: String }] // Backup codes for 2FA
});

module.exports = mongoose.model("Admin", AdminSchema);
