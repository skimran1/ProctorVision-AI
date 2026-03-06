const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

// Generate 2FA secret for a user
const generateSecret = (email) => {
    const secret = speakeasy.generateSecret({
        name: `ProctorVision-AI (${email})`,
        issuer: 'ProctorVision-AI'
    });
    return secret;
};

// Generate QR code for 2FA setup
const generateQRCode = async (secret) => {
    try {
        const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
        return qrCodeUrl;
    } catch (error) {
        console.error('QR Code generation error:', error);
        throw error;
    }
};

// Verify TOTP token
const verifyToken = (secret, token) => {
    return speakeasy.totp.verify({
        secret: secret,
        encoding: 'base32',
        token: token,
        window: 2 // Allow 2 time steps (60 seconds) of tolerance
    });
};

// Generate backup codes
const generateBackupCodes = (count = 10) => {
    const codes = [];
    for (let i = 0; i < count; i++) {
        // Generate 8-digit backup code
        const code = Math.floor(10000000 + Math.random() * 90000000).toString();
        codes.push(code);
    }
    return codes;
};

module.exports = {
    generateSecret,
    generateQRCode,
    verifyToken,
    generateBackupCodes
};
